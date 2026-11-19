"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  Key,
  Users,
  UserPlus,
  Trash2,
  Lock,
  CheckCircle2,
  AlertCircle,
  Copy,
  ExternalLink,
  HardDrive,
  CloudCheck,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { formatDate } from "@/lib/formatters";

export default function TeamSettingsPage() {
  const {
    currentUser,
    users,
    teamSettings,
    removeUser,
    updateTeamCode,
    changePassword,
    isConfiguredWithSupabase,
  } = useApp();

  const isAdmin = currentUser?.role === "admin";

  // Access Code State
  const [newCode, setNewCode] = useState(teamSettings.team_access_code);
  const [codeSuccess, setCodeSuccess] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);

  // Password Change State
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [copiedCode, setCopiedCode] = useState(false);

  // Handle Team Code Update (Admin only)
  const handleUpdateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setCodeSuccess(null);
    setCodeError(null);

    const res = await updateTeamCode(newCode);
    if (res.success) {
      setCodeSuccess("Team Access Code successfully updated!");
    } else {
      setCodeError(res.error || "Failed to update access code");
    }
  };

  // Handle Password Change
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordSuccess(null);
    setPasswordError(null);

    if (newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    const res = await changePassword(newPassword);
    if (res.success) {
      setPasswordSuccess("Your password has been successfully updated!");
      setNewPassword("");
      setConfirmPassword("");
    } else {
      setPasswordError(res.error || "Failed to update password");
    }
  };

  // Handle Member Removal
  const handleRemoveMember = async (userId: string, memberName: string) => {
    if (
      confirm(
        `Are you sure you want to remove team member "${memberName}"? This will free up 1 of the 5 allowed account slots.`
      )
    ) {
      const res = await removeUser(userId);
      if (!res.success) {
        alert(res.error);
      }
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black text-[#0B0F19] tracking-tight flex items-center gap-2.5">
          <span>Team & Access Controls</span>
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Manage team member accounts (max 5), Team Access Code, and security credentials
        </p>
      </div>

      {/* Account Capacity Status (Obsidian Card) */}
      <div className="bg-[#0B0F19] text-white rounded-3xl border border-slate-800 p-6 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-orange-400" />
            <h3 className="font-extrabold text-white text-base">
              Team Member Seats Capacity
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Nepal Prime Properties internal portal license limits active accounts to 5 members.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-3xl font-black text-orange-400 font-mono">
              {users.length}
            </span>
            <span className="text-sm font-bold text-slate-500"> / {teamSettings.max_users}</span>
            <div className="text-[10px] uppercase font-black tracking-widest text-slate-400">
              Active Seats
            </div>
          </div>
          <div className="w-20 h-2.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              style={{
                width: `${(users.length / teamSettings.max_users) * 100}%`,
              }}
              className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full"
            />
          </div>
        </div>
      </div>

      {/* Team Access Code Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">
                Shared Team Access Code
              </h3>
              <p className="text-xs text-slate-400">
                Mandatory security code required for team member registration
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <div className="px-4 py-2 rounded-2xl bg-[#0B0F19] text-orange-400 border border-slate-800 font-mono font-black text-base tracking-widest shadow-sm">
              {teamSettings.team_access_code}
            </div>
            <button
              onClick={() => copyToClipboard(teamSettings.team_access_code)}
              className="p-2.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors shadow-xs"
              title="Copy Access Code"
            >
              <Copy className="w-4 h-4" />
            </button>
          </div>
        </div>

        {copiedCode && (
          <p className="text-xs text-emerald-600 font-bold">
            ✓ Copied access code to clipboard!
          </p>
        )}

        {isAdmin ? (
          <form onSubmit={handleUpdateCode} className="pt-4 border-t border-slate-100 space-y-3">
            <label className="block text-xs font-bold text-slate-800">
              Admin Privilege: Change Shared Access Code
            </label>
            <div className="flex flex-col sm:flex-row gap-2 max-w-md">
              <input
                type="text"
                required
                minLength={4}
                value={newCode}
                onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                placeholder="e.g. PRIME2026"
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 font-mono uppercase font-black text-sm outline-none focus:border-orange-500"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#0B0F19] hover:bg-slate-800 text-white font-bold text-xs sm:text-sm transition-colors shadow-xs"
              >
                Update Code
              </button>
            </div>

            {codeSuccess && (
              <p className="text-xs text-emerald-600 font-bold">{codeSuccess}</p>
            )}
            {codeError && (
              <p className="text-xs text-red-600 font-bold">{codeError}</p>
            )}
          </form>
        ) : (
          <p className="text-xs text-slate-400 italic pt-2 border-t border-slate-100">
            Only the Admin account can change the Team Access Code.
          </p>
        )}
      </div>

      {/* Active Team Members List */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">Active Team Members</h3>
            <p className="text-xs text-slate-400">
              Accounts authorized to log into Nepal Prime Properties internal operations
            </p>
          </div>
          <span className="text-xs font-black text-orange-600 bg-orange-50 px-3 py-1 rounded-full border border-orange-200">
            {users.length} of 5 Active
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {users.map((member) => {
            const isMe = currentUser?.id === member.id;
            const canRemove = isAdmin && !isMe;

            return (
              <div
                key={member.id}
                className="py-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-2xl bg-[#0B0F19] text-orange-400 border border-slate-800 flex items-center justify-center font-black text-sm shrink-0 shadow-xs">
                    {member.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-slate-900 text-sm truncate">
                        {member.name}
                      </span>
                      {isMe && (
                        <span className="text-[9px] font-black text-orange-700 bg-orange-100 px-2 py-0.5 rounded-full">
                          YOU
                        </span>
                      )}
                      <span
                        className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          member.role === "admin"
                            ? "bg-[#0B0F19] text-orange-400 border border-slate-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {member.role}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1 truncate">
                      {member.email} • Registered on {formatDate(member.created_at)}
                    </div>
                  </div>
                </div>

                {canRemove && (
                  <button
                    onClick={() => handleRemoveMember(member.id, member.name)}
                    className="p-2 rounded-xl text-slate-300 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title={`Remove ${member.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Change Password Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-orange-500/10 text-orange-600 flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">
              Change Your Account Password
            </h3>
            <p className="text-xs text-slate-400">
              Update authentication password for {currentUser?.email}
            </p>
          </div>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-3.5 max-w-md">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              New Password (minimum 6 characters)
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-orange-500"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-orange-500/20 active:scale-95 transition-all"
          >
            Update Password
          </button>

          {passwordSuccess && (
            <p className="text-xs text-emerald-600 font-bold">{passwordSuccess}</p>
          )}
          {passwordError && (
            <p className="text-xs text-red-600 font-bold">{passwordError}</p>
          )}
        </form>
      </div>

      {/* Supabase Connection Setup Box */}
      <div className="bg-slate-50 rounded-3xl border border-slate-200 p-6 space-y-3">
        <div className="flex items-center gap-2">
          {isConfiguredWithSupabase ? (
            <CloudCheck className="w-5 h-5 text-emerald-600" />
          ) : (
            <HardDrive className="w-5 h-5 text-orange-500" />
          )}
          <h4 className="font-extrabold text-slate-900 text-sm">
            {isConfiguredWithSupabase
              ? "Live Supabase Cloud Connected"
              : "Running in Instant Offline / Demo Workspace"}
          </h4>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          The app is configured to persist all changes locally in real time. To connect to your Supabase Postgres database, Authentication, and Storage bucket for multi-device sync, add your project credentials to <code className="bg-white px-2 py-0.5 rounded border border-slate-200 font-mono text-[11px] font-bold">.env.local</code>:
        </p>

        <div className="p-3.5 bg-white rounded-2xl border border-slate-200 text-xs font-mono text-slate-800 space-y-1">
          <div>NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co</div>
          <div>NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key</div>
        </div>

        <p className="text-[11px] text-slate-500">
          Run the provided <code className="font-mono text-orange-600 font-bold">supabase/schema.sql</code> script in your Supabase SQL editor to create all tables and RLS security policies.
        </p>
      </div>
    </div>
  );
}
