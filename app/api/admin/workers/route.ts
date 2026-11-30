import { NextResponse } from "next/server";
import { getCurrentAppUser } from "@/lib/clerk/server";
import { getServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { role } = await getCurrentAppUser();

    if (role !== "admin") {
      return NextResponse.json(
        { error: "Unauthorized. Administrator privileges required." },
        { status: 403 }
      );
    }

    const supabase = getServiceSupabase();

    // Fetch all workers
    const { data: workers, error } = await supabase
      .from("users")
      .select("*")
      .eq("role", "worker")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Also fetch tasks assigned to each worker to compute active task count
    const { data: complaints } = await supabase
      .from("complaints")
      .select("id, status, assigned_worker_id")
      .not("assigned_worker_id", "is", null);

    const workerStats = (workers || []).map((worker) => {
      const assigned = (complaints || []).filter(
        (c) => c.assigned_worker_id === worker.id
      );
      return {
        ...worker,
        total_assigned: assigned.length,
        in_progress: assigned.filter((c) => c.status === "In Progress").length,
        resolved: assigned.filter((c) => c.status === "Resolved").length,
      };
    });

    return NextResponse.json({ workers: workerStats });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}
