"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, Key, Lock, Mail, User, ArrowRight, ShieldCheck } from "lucide-react";
import { useApp } from "@/context/AppContext";

export default function SignupPage() {
  const router = useRouter();
  const { signup, users, teamSettings } = useApp();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [teamCode, setTeamCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    const res = await signup(name, email, password, teamCode);
    setLoading(false);

    if (res.success) {
      router.push("/");
    } else {
      setError(res.error || "Signup failed");
    }
  };

  const isFull = users.length >= teamSettings.max_users;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#FFF7ED]/30">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-orange-100 p-6 sm:p-8 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 text-white flex items-center justify-center mx-auto shadow-md shadow-orange-500/20">
            <Building2 className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            Join the Team
          </h1>
          <p className="text-xs text-gray-500">
            Create your Nepal Prime Properties internal account
          </p>
        </div>

        {/* Capacity banner */}
        <div className="p-3 rounded-2xl bg-[#FFF7ED] border border-orange-200 flex items-center justify-between text-xs">
          <span className="font-semibold text-gray-700">Team Capacity:</span>
          <span className="font-black text-orange-600">
            {users.length} of {teamSettings.max_users} accounts used
          </span>
        </div>

        {isFull ? (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs space-y-2">
            <p className="font-bold">Team Member Limit Reached (Max 5)</p>
            <p>
              All 5 team member slots are currently filled. An existing Admin must remove an account from Team Settings before a new member can register.
            </p>
            <Link
              href="/login"
              className="inline-block mt-2 font-bold text-red-900 underline"
            >
              Return to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                {error}
              </div>
            )}

            {/* Team Access Code Field */}
            <div>
              <label className="block text-xs font-bold text-orange-700 mb-1">
                Shared Team Access Code *
              </label>
              <div className="relative">
                <Key className="w-4 h-4 absolute left-3.5 top-3 text-orange-500" />
                <input
                  type="text"
                  required
                  placeholder="Ask Admin (e.g. PRIME2026)"
                  value={teamCode}
                  onChange={(e) => setTeamCode(e.target.value.toUpperCase())}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-orange-300 bg-orange-50/40 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm font-mono uppercase font-black outline-none transition-all placeholder:text-gray-400"
                />
              </div>
              <p className="text-[10px] text-gray-500 mt-1">
                Demo code: <code className="font-bold text-orange-600 font-mono">{teamSettings.team_access_code}</code>
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Your Full Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3.5 top-3 text-gray-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Sujan Shrestha"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-3 text-gray-400" />
                <input
                  type="email"
                  required
                  placeholder="name@nepalprime.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Create Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3 text-gray-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 text-sm outline-none transition-all"
                />
              </div>
              <p className="text-[10px] text-gray-400 mt-1">Minimum 6 characters</p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm shadow-md shadow-orange-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{loading ? "Creating account..." : "Sign Up & Join Team"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* Login Link */}
        <div className="text-center pt-2 border-t border-orange-100 text-xs text-gray-500">
          Already registered?{" "}
          <Link
            href="/login"
            className="font-bold text-orange-600 hover:text-orange-700 hover:underline"
          >
            Log into your account
          </Link>
        </div>
      </div>
    </div>
  );
}
