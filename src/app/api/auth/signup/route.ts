import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, password, teamCode } = body;

    if (!name || !email || !password || !teamCode) {
      return NextResponse.json(
        { error: "Name, email, password, and Team Access Code are all required." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabaseClient();

    // If Supabase is connected, validate against Supabase tables
    if (supabase) {
      // 1. Fetch current team settings from DB
      const { data: settings, error: settingsError } = await supabase
        .from("team_settings")
        .select("team_access_code, max_users")
        .limit(1)
        .single();

      if (settingsError && settingsError.code !== "PGRST116") {
        console.error("Settings query error:", settingsError);
      }

      const activeCode = settings?.team_access_code || "PRIME2026";
      const maxUsers = settings?.max_users || 5;

      // 2. Validate Team Access Code server-side
      if (teamCode.trim().toUpperCase() !== activeCode.toUpperCase()) {
        return NextResponse.json(
          { error: "Invalid Team Access Code. Please obtain the active code from your Admin." },
          { status: 403 }
        );
      }

      // 3. Check current account count
      const { count } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true });

      if (count !== null && count >= maxUsers) {
        return NextResponse.json(
          { error: `Maximum team limit of ${maxUsers} accounts reached. Admin must remove an existing member first.` },
          { status: 403 }
        );
      }

      // 4. Check if first account (becomes admin)
      const role = (count === 0 || count === null) ? "admin" : "member";

      // 5. Sign up user in Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            full_name: name.trim(),
            role,
          },
        },
      });

      if (authError) {
        return NextResponse.json({ error: authError.message }, { status: 400 });
      }

      if (authData.user) {
        // Insert profile
        await supabase.from("profiles").insert([
          {
            id: authData.user.id,
            email: email.trim().toLowerCase(),
            name: name.trim(),
            role,
          },
        ]);
      }

      return NextResponse.json({ success: true, role });
    }

    // Fallback if Supabase not configured: validate against default/env code
    const defaultCode = process.env.TEAM_ACCESS_CODE || "PRIME2026";
    if (teamCode.trim().toUpperCase() !== defaultCode.toUpperCase()) {
      return NextResponse.json(
        { error: "Invalid Team Access Code. Please obtain the active code from your Admin." },
        { status: 403 }
      );
    }

    return NextResponse.json({ success: true, role: "member" });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
