"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { createClient } from "@/lib/supabase/client";
import { Building2 } from "lucide-react";

export default function AuthCallbackPage() {
  const router = useRouter();
  const { signInWithGoogle } = useApp();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function handleAuth() {
      const supabase = createClient();
      if (!supabase) {
        router.replace("/");
        return;
      }

      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) {
          setErrorMsg(error.message);
          return;
        }

        if (data.session?.user) {
          const user = data.session.user;
          const email = user.email || "";
          const name =
            user.user_metadata?.full_name ||
            user.user_metadata?.name ||
            email.split("@")[0];
          const avatarUrl = user.user_metadata?.avatar_url;

          await signInWithGoogle({
            email,
            name,
            avatarUrl,
          });

          router.replace("/");
        } else {
          router.replace("/login");
        }
      } catch (err: unknown) {
        console.error("Auth callback error:", err);
        setErrorMsg("Authentication callback encountered an error.");
      }
    }

    handleAuth();
  }, [router, signInWithGoogle]);

  if (errorMsg) {
    return (
      <div className="min-h-screen bg-[#0B0F19] text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#111827] border border-red-500/30 rounded-2xl p-6 text-center space-y-4">
          <div className="text-red-400 font-bold text-sm">{errorMsg}</div>
          <button
            onClick={() => router.replace("/login")}
            className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold"
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0F19] text-white flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 text-white flex items-center justify-center shadow-lg shadow-orange-500/30 animate-pulse">
          <Building2 className="w-6 h-6" />
        </div>
        <p className="text-xs font-semibold text-slate-400">Verifying Google Account...</p>
      </div>
    </div>
  );
}
