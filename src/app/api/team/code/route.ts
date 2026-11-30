import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { newCode } = body;

    if (!newCode || newCode.trim().length < 4) {
      return NextResponse.json(
        { error: "Access code must be at least 4 characters long." },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabaseClient();

    if (supabase) {
      // Check session
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      // Check if user is Admin
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", session.user.id)
        .single();

      if (profile?.role !== "admin") {
        return NextResponse.json(
          { error: "Only the Admin account can update the Team Access Code." },
          { status: 403 }
        );
      }

      // Update team settings
      const { error: updateError } = await supabase
        .from("team_settings")
        .update({
          team_access_code: newCode.trim().toUpperCase(),
          updated_at: new Date().toISOString(),
          updated_by: session.user.id,
        })
        .neq("id", "00000000-0000-0000-0000-000000000000"); // matches any row

      if (updateError) {
        return NextResponse.json({ error: updateError.message }, { status: 500 });
      }
    }

    return NextResponse.json({ success: true, newCode: newCode.trim().toUpperCase() });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
