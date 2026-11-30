import { NextResponse } from "next/server";
import { getCurrentAppUser } from "@/lib/clerk/server";
import { getServiceSupabase } from "@/lib/supabase/server";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { appUser, role } = await getCurrentAppUser();

    if (!appUser || (role !== "worker" && role !== "admin")) {
      return NextResponse.json(
        { error: "Unauthorized. Worker privileges required." },
        { status: 403 }
      );
    }

    const { completion_image_url, notes } = await req.json();

    if (!completion_image_url) {
      return NextResponse.json(
        { error: "A cleanup verification photo is required to mark the task complete." },
        { status: 400 }
      );
    }

    const supabase = getServiceSupabase();

    // Verify task exists and is assigned to this worker (unless admin)
    const { data: complaint, error: fetchError } = await supabase
      .from("complaints")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchError || !complaint) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }

    if (role === "worker" && complaint.assigned_worker_id !== appUser.id) {
      return NextResponse.json(
        { error: "This task is not assigned to your account." },
        { status: 403 }
      );
    }

    // Append worker notes to admin remarks if provided
    let updatedRemarks = complaint.admin_remarks || "";
    if (notes && notes.trim().length > 0) {
      const workerNote = `[Worker Note - ${appUser.full_name}]: ${notes.trim()}`;
      updatedRemarks = updatedRemarks
        ? `${updatedRemarks}\n\n${workerNote}`
        : workerNote;
    }

    // Update status to Resolved and save completion photo
    const { data: updatedComplaint, error: updateError } = await supabase
      .from("complaints")
      .update({
        status: "Resolved",
        completion_image_url,
        completed_at: new Date().toISOString(),
        admin_remarks: updatedRemarks || null,
      })
      .eq("id", id)
      .select("*, users:user_id(*), assigned_worker:assigned_worker_id(*)")
      .single();

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, complaint: updatedComplaint });
  } catch (err: any) {
    console.error("Worker task complete error:", err);
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}
