import { NextResponse } from "next/server";
import { getCurrentAppUser } from "@/lib/clerk/server";
import { getServiceSupabase } from "@/lib/supabase/server";
import { complaintSchema } from "@/lib/validations/complaint";

export async function POST(req: Request) {
  try {
    const { appUser } = await getCurrentAppUser();

    if (!appUser) {
      return NextResponse.json(
        { error: "You must be signed in to submit a complaint." },
        { status: 401 }
      );
    }

    const json = await req.json();
    const parsed = complaintSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { title, description, waste_type, location, latitude, longitude } =
      parsed.data;
    const imageUrl = json.image_url || null;

    const supabase = getServiceSupabase();

    const { data: insertedData, error: insertError } = await supabase
      .from("complaints")
      .insert({
        user_id: appUser.id,
        title,
        description,
        waste_type,
        location,
        latitude: latitude || null,
        longitude: longitude || null,
        image_url: imageUrl,
        status: "Submitted",
      })
      .select("id")
      .single();

    if (insertError) {
      console.error("Complaint insert error:", insertError);
      return NextResponse.json(
        { error: insertError.message || "Failed to submit complaint" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, id: insertedData.id });
  } catch (err) {
    console.error("Error creating complaint:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
