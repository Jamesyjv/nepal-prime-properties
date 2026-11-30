"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Building2, ShieldAlert } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();

  useEffect(() => {
    // Registration is closed: redirect to login
    router.replace("/login");
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0B0F19] text-white">
      <div className="w-full max-w-md bg-[#111827] rounded-3xl border border-slate-800 p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-orange-500/10 text-orange-400 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-white">Registration Closed</h2>
        <p className="text-xs text-slate-400">
          Public registration is disabled. Please sign in with your authorized administrator credentials.
        </p>
        <Link
          href="/login"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs"
        >
          <Building2 className="w-4 h-4" />
          <span>Go to Sign In</span>
        </Link>
      </div>
    </div>
  );
}
