import { NextResponse } from "next/server";
import { getCurrentAppUser } from "@/lib/clerk/server";
import { getServiceSupabase } from "@/lib/supabase/server";
import { adminUpdateSchema } from "@/lib/validations/complaint";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { appUser, role } = await getCurrentAppUser();

    if (role !== "admin" || !appUser) {
      return NextResponse.json(
        { error: "Unauthorized. Administrator privileges required." },
        { status: 403 }
      );
    }

    const json = await req.json();
    const parsed = adminUpdateSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { status, admin_remarks, assigned_worker_id } = parsed.data;
    const supabase = getServiceSupabase();

    // Check if worker was newly assigned
    const updatePayload: Record<string, any> = {
      status,
      admin_remarks: admin_remarks ? admin_remarks.trim() : null,
      assigned_worker_id: assigned_worker_id || null,
    };

    // If a worker is assigned and status is still Submitted, elevate to In Progress
    if (assigned_worker_id && status === "Submitted") {
      updatePayload.status = "In Progress";
    }

    const { data: updatedComplaint, error: updateError } = await supabase
      .from("complaints")
      .update(updatePayload)
      .eq("id", id)
      .select("*, users:user_id(*), assigned_worker:assigned_worker_id(*)")
      .single();

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    // Record task assignment history if a worker is assigned
    if (assigned_worker_id) {
      await supabase.from("task_assignments").insert({
        complaint_id: id,
        worker_id: assigned_worker_id,
        assigned_by: appUser.id,
        notes: admin_remarks || null,
      });
    }

    return NextResponse.json({ success: true, complaint: updatedComplaint });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}
