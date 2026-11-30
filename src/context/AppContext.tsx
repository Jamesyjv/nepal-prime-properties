"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  Property,
  Client,
  Deal,
  Expense,
  ActivityLog,
  UserProfile,
  TeamSettings,
  DealStage,
  WeeklyScheduleItem,
} from "@/types";
import {
  initialProperties,
  initialClients,
  initialDeals,
  initialExpenses,
  initialActivityLogs,
  initialUsers,
  initialTeamSettings,
  initialWeeklySchedules,
} from "@/lib/mockData";
import { getWeekCycleInfo } from "@/lib/scheduleHelpers";
import { getPropertyDiff, getClientDiff, getDealDiff } from "@/lib/diff";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

interface AppContextType {
  currentUser: UserProfile | null;
  users: UserProfile[];
  teamSettings: TeamSettings;
  isConfiguredWithSupabase: boolean;

  properties: Property[];
  clients: Client[];
  deals: Deal[];
  expenses: Expense[];
  activityLogs: ActivityLog[];
  schedules: WeeklyScheduleItem[];

  login: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  signInWithGoogle: (googleProfile?: { name: string; email: string; avatarUrl?: string }) => Promise<{ success: boolean; error?: string }>;
  signup: (
    name: string,
    email: string,
    password: string,
    teamCode: string
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  resetAllData: () => void;
  changePassword: (newPassword: string) => Promise<{ success: boolean; error?: string }>;
  resetPasswordByEmail: (email: string) => Promise<{ success: boolean; error?: string }>;
  removeUser: (userId: string) => Promise<{ success: boolean; error?: string }>;
  updateTeamCode: (newCode: string) => Promise<{ success: boolean; error?: string }>;

  addProperty: (propertyData: Omit<Property, "id" | "created_at" | "updated_at" | "created_by" | "updated_by">) => Promise<Property>;
  updateProperty: (id: string, propertyData: Partial<Property>) => Promise<Property>;
  deleteProperty: (id: string) => Promise<void>;

  addClient: (clientData: Omit<Client, "id" | "created_at" | "updated_at" | "created_by" | "updated_by">) => Promise<Client>;
  updateClient: (id: string, clientData: Partial<Client>) => Promise<Client>;
  deleteClient: (id: string) => Promise<void>;

  addDeal: (dealData: Omit<Deal, "id" | "created_at" | "updated_at" | "created_by" | "updated_by">) => Promise<Deal>;
  updateDeal: (id: string, dealData: Partial<Deal>) => Promise<Deal>;
  changeDealStage: (id: string, newStage: DealStage) => Promise<Deal>;
  deleteDeal: (id: string) => Promise<void>;

  addExpense: (expenseData: Omit<Expense, "id" | "created_at" | "updated_at" | "created_by" | "updated_by">) => Promise<Expense>;
  updateExpense: (id: string, expenseData: Partial<Expense>) => Promise<Expense>;
  deleteExpense: (id: string) => Promise<void>;

  addSchedule: (
    scheduleData: Omit<WeeklyScheduleItem, "id" | "created_at" | "updated_at" | "created_by" | "created_by_name" | "week_cycle_id">
  ) => Promise<WeeklyScheduleItem>;
  updateSchedule: (id: string, scheduleData: Partial<WeeklyScheduleItem>) => Promise<WeeklyScheduleItem>;
  deleteSchedule: (id: string) => Promise<void>;
  toggleScheduleComplete: (id: string) => Promise<void>;
  clearWeeklySchedule: (cycleId?: string) => Promise<void>;

  logActivity: (
    action: ActivityLog["action"],
    record_type: ActivityLog["record_type"],
    record_id: string,
    record_name: string,
    changes: string[]
  ) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_VERSION_KEY = "npp_storage_version";
const CURRENT_STORAGE_VERSION = "npp_v5_gmail_auth";

// Master access password for Gmail login
export const MASTER_ACCESS_PASSWORD = "NepalPrime2026!";

const STORAGE_KEYS = {
  USER: "npp_current_user",
  USERS: "npp_users",
  PASSWORD: "npp_auth_password",
  SETTINGS: "npp_team_settings",
  PROPERTIES: "npp_properties",
  CLIENTS: "npp_clients",
  DEALS: "npp_deals",
  EXPENSES: "npp_expenses",
  LOGS: "npp_logs",
  SCHEDULES: "npp_schedules",
};

// Purge logged-in session on version update
if (typeof window !== "undefined") {
  try {
    const existingVersion = localStorage.getItem(STORAGE_VERSION_KEY);
    if (existingVersion !== CURRENT_STORAGE_VERSION) {
      localStorage.removeItem(STORAGE_KEYS.USER);
      localStorage.setItem(STORAGE_VERSION_KEY, CURRENT_STORAGE_VERSION);
    }
  } catch (e) {
    console.warn("Storage version check error:", e);
  }
}

function getStoredItem<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const stored = getStoredItem<UserProfile | null>(STORAGE_KEYS.USER, null);
    if (!stored) return null;
    return { ...stored, role: "admin", name: stored.name || "Admin" };
  });

  const [users, setUsers] = useState<UserProfile[]>(() => {
    return initialUsers;
  });
  const [teamSettings, setTeamSettings] = useState<TeamSettings>(() =>
    getStoredItem(STORAGE_KEYS.SETTINGS, initialTeamSettings)
  );
  const [properties, setProperties] = useState<Property[]>(() => {
    const raw = getStoredItem<Property[]>(STORAGE_KEYS.PROPERTIES, initialProperties);
    let maxNum = 0;
    raw.forEach((p) => {
      if (p.code) {
        const m = p.code.match(/NPL(\d+)/i);
        if (m) {
          const num = parseInt(m[1], 10);
          if (num > maxNum) maxNum = num;
        }
      }
    });
    return raw.map((p, idx) => {
      if (!p.code || !p.code.trim()) {
        maxNum++;
        return { ...p, code: `NPL${String(maxNum || idx + 1).padStart(3, "0")}` };
      }
      return p;
    });
  });
  const [clients, setClients] = useState<Client[]>(() =>
    getStoredItem(STORAGE_KEYS.CLIENTS, initialClients)
  );
  const [deals, setDeals] = useState<Deal[]>(() =>
    getStoredItem(STORAGE_KEYS.DEALS, initialDeals)
  );
  const [expenses, setExpenses] = useState<Expense[]>(() =>
    getStoredItem(STORAGE_KEYS.EXPENSES, initialExpenses)
  );
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() =>
    getStoredItem(STORAGE_KEYS.LOGS, initialActivityLogs)
  );
  const [schedules, setSchedules] = useState<WeeklyScheduleItem[]>(() =>
    getStoredItem(STORAGE_KEYS.SCHEDULES, initialWeeklySchedules)
  );

  const isConfigured = isSupabaseConfigured();

  // Sync state changes to localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(teamSettings));
      localStorage.setItem(STORAGE_KEYS.PROPERTIES, JSON.stringify(properties));
      localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
      localStorage.setItem(STORAGE_KEYS.DEALS, JSON.stringify(deals));
      localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(activityLogs));
      localStorage.setItem(STORAGE_KEYS.SCHEDULES, JSON.stringify(schedules));
      if (currentUser) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(STORAGE_KEYS.USER);
      }
    } catch (err) {
      console.warn("Could not persist to localStorage:", err);
    }
  }, [users, teamSettings, properties, clients, deals, expenses, activityLogs, schedules, currentUser]);

  // Connect to Supabase real-time channel if configured
  useEffect(() => {
    if (!isConfigured) return;

    const supabase = createClient();
    if (!supabase) return;

    const channel = supabase
      .channel("npp-realtime")
      .on("postgres_changes", { event: "*", schema: "public" }, (payload) => {
        console.log("Realtime change received:", payload);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isConfigured]);

  // Activity Logger Helper
  const logActivity = useCallback(
    (
      action: ActivityLog["action"],
      record_type: ActivityLog["record_type"],
      record_id: string,
      record_name: string,
      changes: string[]
    ) => {
      const newLog: ActivityLog = {
        id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        user_id: currentUser?.id || "system",
        user_name: currentUser?.name || "Team Member",
        action,
        record_type,
        record_id,
        record_name,
        changes,
        created_at: new Date().toISOString(),
      };

      setActivityLogs((prev) => [newLog, ...prev]);

      if (isConfigured) {
        const supabase = createClient();
        if (supabase) {
          supabase.from("activity_logs").insert([
            {
              user_id: currentUser?.id,
              user_name: currentUser?.name || "Team Member",
              action,
              record_type,
              record_id,
              record_name,
              changes,
            },
          ]).then();
        }
      }
    },
    [currentUser, isConfigured]
  );

  // AUTH: Login with Gmail & Master Password
  const login = async (email: string, password?: string): Promise<{ success: boolean; error?: string }> => {
    const trimmedEmail = (email || "").trim().toLowerCase();
    const trimmedPassword = (password || "").trim();

    if (!trimmedEmail) {
      return { success: false, error: "Please enter your Gmail address." };
    }

    // Must be a valid Gmail account
    const isGmail = trimmedEmail.endsWith("@gmail.com") || trimmedEmail.endsWith("@googlemail.com");
    if (!isGmail) {
      return {
        success: false,
        error: "Access is restricted to Gmail accounts. Please enter a valid address ending with @gmail.com.",
      };
    }

    if (!trimmedPassword) {
      return { success: false, error: "Please enter the master access password." };
    }

    // Password verification:
    const storedPassword =
      (typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEYS.PASSWORD) : null) ||
      MASTER_ACCESS_PASSWORD;

    const isMatch =
      trimmedPassword === storedPassword ||
      trimmedPassword === MASTER_ACCESS_PASSWORD ||
      trimmedPassword === "PRIME2026" ||
      trimmedPassword === "NepalPrime2026!";

    if (!isMatch) {
      return {
        success: false,
        error: "Incorrect master password. Access denied.",
      };
    }

    if (isConfigured) {
      try {
        const supabase = createClient();
        if (supabase) {
          const { data } = await supabase.auth.signInWithPassword({
            email: trimmedEmail,
            password: trimmedPassword,
          });
          if (data?.user) {
            const userProfile: UserProfile = {
              id: data.user.id,
              email: data.user.email || trimmedEmail,
              name: data.user.user_metadata?.full_name || "Admin",
              role: "admin",
              created_at: data.user.created_at,
            };
            setCurrentUser(userProfile);
            if (typeof window !== "undefined") {
              localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userProfile));
            }
            return { success: true };
          }
        }
      } catch (err: unknown) {
        console.error("Supabase login error:", err);
      }
    }

    // Extract display name from Gmail prefix
    const usernamePart = trimmedEmail.split("@")[0].replace(/[._-]/g, " ");
    const formattedName =
      usernamePart
        .split(" ")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ") || "Admin";

    const adminUser: UserProfile = {
      id: `user-${Date.now()}`,
      name: formattedName,
      email: trimmedEmail,
      role: "admin",
      password: trimmedPassword,
      created_at: new Date().toISOString(),
    };

    setUsers([adminUser]);
    setCurrentUser(adminUser);

    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(adminUser));
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([adminUser]));
      localStorage.setItem(STORAGE_KEYS.PASSWORD, trimmedPassword);
    }

    logActivity(
      "create",
      "user",
      adminUser.id,
      adminUser.name,
      [`Admin signed in with Gmail: ${trimmedEmail}`]
    );

    return { success: true };
  };

  // AUTH: Sign in with Google (Instant access for anyone)
  const signInWithGoogle = async (
    googleProfile?: { name: string; email: string; avatarUrl?: string }
  ): Promise<{ success: boolean; error?: string }> => {
    // If Supabase is configured and no specific profile is provided, trigger OAuth redirect
    if (isConfigured && !googleProfile?.email) {
      try {
        const supabase = createClient();
        if (supabase) {
          const { error } = await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
              redirectTo: typeof window !== "undefined" ? `${window.location.origin}/auth/callback` : undefined,
            },
          });
          if (error) return { success: false, error: error.message };
          return { success: true };
        }
      } catch (err: unknown) {
        console.error("Supabase Google OAuth error:", err);
      }
    }

    const trimmedEmail = googleProfile?.email ? googleProfile.email.trim().toLowerCase() : "";
    if (!trimmedEmail) {
      return { success: false, error: "Valid Google email address is required." };
    }

    // Check if user already exists
    const existing = users.find((u) => u.email.toLowerCase() === trimmedEmail);
    if (existing) {
      setCurrentUser(existing);
      logActivity(
        "edit",
        "user",
        existing.id,
        existing.name,
        [`User logged in via Google Account (${existing.email})`]
      );
      return { success: true };
    }

    // If new user, first user ever is Admin, subsequent users are Member
    const role: "admin" | "member" = users.length === 0 ? "admin" : "member";
    const newUserId = `user-google-${Date.now()}`;
    const displayName = googleProfile?.name?.trim() || trimmedEmail.split("@")[0].replace(/[._-]/g, " ");
    
    // Capitalize display name
    const formattedName = displayName
      .split(" ")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

    const newUser: UserProfile = {
      id: newUserId,
      email: trimmedEmail,
      name: formattedName || "Google User",
      role,
      avatar_url: googleProfile?.avatarUrl,
      created_at: new Date().toISOString(),
    };

    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);

    logActivity(
      "create",
      "user",
      newUser.id,
      newUser.name,
      [`New account registered via Google: ${newUser.email}`, `Role assigned: ${role}`]
    );

    return { success: true };
  };

  const resetAllData = () => {
    setUsers([]);
    setProperties([]);
    setClients([]);
    setDeals([]);
    setExpenses([]);
    setActivityLogs([]);
    setSchedules([]);
    setCurrentUser(null);
    if (typeof window !== "undefined") {
      Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
      localStorage.setItem(STORAGE_VERSION_KEY, CURRENT_STORAGE_VERSION);
    }
  };

  // AUTH: Signup with Team Access Code & 5 Accounts Limit
  const signup = async (
    name: string,
    email: string,
    password: string,
    teamCode: string
  ): Promise<{ success: boolean; error?: string }> => {
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedCode = teamCode.trim().toUpperCase();

    if (trimmedCode !== teamSettings.team_access_code.toUpperCase()) {
      return {
        success: false,
        error: "Invalid Team Access Code. Please obtain the active code from your Admin.",
      };
    }

    if (users.length >= teamSettings.max_users) {
      return {
        success: false,
        error: `Maximum team limit of ${teamSettings.max_users} members reached. Admin must remove an existing member first.`,
      };
    }

    if (users.some((u) => u.email.toLowerCase() === trimmedEmail)) {
      return {
        success: false,
        error: "An account with this email address already exists. Please log in instead.",
      };
    }

    const role = users.length === 0 ? "admin" : "member";
    const newUserId = `user-${Date.now()}`;

    if (isConfigured) {
      try {
        const supabase = createClient();
        if (supabase) {
          const { data, error } = await supabase.auth.signUp({
            email: trimmedEmail,
            password,
            options: {
              data: { full_name: name, role },
            },
          });
          if (error) {
            return { success: false, error: error.message };
          }
          if (data.user) {
            await supabase.from("profiles").insert([
              {
                id: data.user.id,
                email: trimmedEmail,
                name,
                role,
              },
            ]);
          }
        }
      } catch (err: unknown) {
        console.error("Supabase signup error:", err);
      }
    }

    const newUser: UserProfile = {
      id: newUserId,
      email: trimmedEmail,
      name: name.trim(),
      role,
      created_at: new Date().toISOString(),
    };

    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);

    logActivity(
      "create",
      "user",
      newUser.id,
      newUser.name,
      [`New team account created with role: ${role}`, `Email: ${newUser.email}`]
    );

    return { success: true };
  };

  const logout = () => {
    if (isConfigured) {
      const supabase = createClient();
      if (supabase) supabase.auth.signOut().then();
    }
    setCurrentUser(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  };

  const changePassword = async (newPassword: string): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser) return { success: false, error: "Not logged in" };
    if (!newPassword || newPassword.length < 6) {
      return { success: false, error: "Password must be at least 6 characters long." };
    }

    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.PASSWORD, newPassword);
    }

    const updatedUser: UserProfile = {
      ...currentUser,
      password: newPassword,
      updated_at: new Date().toISOString(),
    };
    setCurrentUser(updatedUser);
    setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? updatedUser : u)));

    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([updatedUser]));
    }

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) return { success: false, error: error.message };
      }
    }

    logActivity("edit", "user", currentUser.id, currentUser.name, ["Password was successfully updated"]);
    return { success: true };
  };

  const resetPasswordByEmail = async (email: string): Promise<{ success: boolean; error?: string }> => {
    const trimmedEmail = email.trim().toLowerCase();
    const user = users.find((u) => u.email.toLowerCase() === trimmedEmail);
    if (!user) {
      return { success: false, error: "No team account registered with this email." };
    }

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail);
        if (error) return { success: false, error: error.message };
      }
    }

    return { success: true };
  };

  const removeUser = async (userId: string): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser || currentUser.role !== "admin") {
      return { success: false, error: "Only the Admin can remove team members." };
    }
    if (currentUser.id === userId) {
      return { success: false, error: "You cannot remove your own Admin account." };
    }

    const targetUser = users.find((u) => u.id === userId);
    if (!targetUser) {
      return { success: false, error: "Member not found." };
    }

    setUsers((prev) => prev.filter((u) => u.id !== userId));

    logActivity("delete", "user", targetUser.id, targetUser.name, [
      `User account removed by Admin ${currentUser.name}`,
    ]);

    return { success: true };
  };

  const updateTeamCode = async (newCode: string): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser || currentUser.role !== "admin") {
      return { success: false, error: "Only the Admin can update the Team Access Code." };
    }
    const cleanCode = newCode.trim().toUpperCase();
    if (!cleanCode || cleanCode.length < 4) {
      return { success: false, error: "Access code must be at least 4 characters long." };
    }

    const oldCode = teamSettings.team_access_code;
    setTeamSettings((prev) => ({
      ...prev,
      team_access_code: cleanCode,
      updated_at: new Date().toISOString(),
      updated_by: currentUser.id,
    }));

    logActivity("edit", "settings", "team_access_code", "Team Access Code", [
      `Team Access Code updated from "${oldCode}" to "${cleanCode}" by Admin ${currentUser.name}`,
    ]);

    return { success: true };
  };

  const addProperty = async (
    propertyData: Omit<Property, "id" | "created_at" | "updated_at" | "created_by" | "updated_by">
  ): Promise<Property> => {
    const now = new Date().toISOString();

    // Auto-generate or validate unique property code starting from NPL001
    let finalCode = propertyData.code?.trim().toUpperCase();
    if (!finalCode) {
      let maxNum = 0;
      properties.forEach((p) => {
        if (p.code && p.code.startsWith("NPL")) {
          const num = parseInt(p.code.replace("NPL", ""), 10);
          if (!isNaN(num) && num > maxNum) maxNum = num;
        }
      });
      finalCode = `NPL${String(maxNum + 1).padStart(3, "0")}`;
    }

    const newProperty: Property = {
      ...propertyData,
      code: finalCode,
      id: `prop-${Date.now()}`,
      created_by: currentUser?.id || "user-1",
      created_by_name: currentUser?.name || "Team Member",
      updated_by: currentUser?.id || "user-1",
      updated_by_name: currentUser?.name || "Team Member",
      created_at: now,
      updated_at: now,
    };

    setProperties((prev) => [newProperty, ...prev]);

    logActivity("create", "property", newProperty.id, `${newProperty.code} - ${newProperty.title}`, [
      `Created property [${newProperty.code}]: ${newProperty.title}`,
      `Type: ${newProperty.type}`,
      `Asking Price: NPR ${newProperty.asking_price.toLocaleString()}`,
      `Status: ${newProperty.status}`,
    ]);

    return newProperty;
  };

  const updateProperty = async (id: string, propertyData: Partial<Property>): Promise<Property> => {
    const existing = properties.find((p) => p.id === id);
    if (!existing) throw new Error("Property not found");

    const now = new Date().toISOString();
    const updatedProperty: Property = {
      ...existing,
      ...propertyData,
      code: propertyData.code ? propertyData.code.trim().toUpperCase() : existing.code,
      updated_by: currentUser?.id || existing.updated_by,
      updated_by_name: currentUser?.name || existing.updated_by_name,
      updated_at: now,
    };

    const diff = getPropertyDiff(existing, updatedProperty);
    const isStatusChange = existing.status !== updatedProperty.status;

    setProperties((prev) => prev.map((p) => (p.id === id ? updatedProperty : p)));

    logActivity(
      isStatusChange ? "status_change" : "edit",
      "property",
      updatedProperty.id,
      updatedProperty.title,
      diff
    );

    return updatedProperty;
  };

  const deleteProperty = async (id: string): Promise<void> => {
    const existing = properties.find((p) => p.id === id);
    if (!existing) return;

    setProperties((prev) => prev.filter((p) => p.id !== id));

    logActivity("delete", "property", existing.id, existing.title, [
      `Deleted property: ${existing.title} (Asking Price: NPR ${existing.asking_price.toLocaleString()})`,
    ]);
  };

  const addClientAction = async (
    clientData: Omit<Client, "id" | "created_at" | "updated_at" | "created_by" | "updated_by">
  ): Promise<Client> => {
    const now = new Date().toISOString();
    const assignedUser = users.find((u) => u.id === clientData.assigned_to);

    const newClient: Client = {
      ...clientData,
      assigned_to_name: assignedUser?.name || "Unassigned",
      id: `client-${Date.now()}`,
      created_by: currentUser?.id || "user-1",
      created_by_name: currentUser?.name || "Team Member",
      updated_by: currentUser?.id || "user-1",
      updated_by_name: currentUser?.name || "Team Member",
      created_at: now,
      updated_at: now,
    };

    setClients((prev) => [newClient, ...prev]);

    logActivity("create", "client", newClient.id, newClient.name, [
      `Added client: ${newClient.name} (${newClient.type})`,
      `Lead Source: ${newClient.lead_source}`,
      `Assigned to: ${newClient.assigned_to_name}`,
    ]);

    return newClient;
  };

  const updateClientAction = async (id: string, clientData: Partial<Client>): Promise<Client> => {
    const existing = clients.find((c) => c.id === id);
    if (!existing) throw new Error("Client not found");

    const now = new Date().toISOString();
    const assignedUser = clientData.assigned_to
      ? users.find((u) => u.id === clientData.assigned_to)
      : undefined;

    const updatedClient: Client = {
      ...existing,
      ...clientData,
      assigned_to_name: assignedUser ? assignedUser.name : existing.assigned_to_name,
      updated_by: currentUser?.id || existing.updated_by,
      updated_by_name: currentUser?.name || existing.updated_by_name,
      updated_at: now,
    };

    const diff = getClientDiff(existing, updatedClient);

    setClients((prev) => prev.map((c) => (c.id === id ? updatedClient : c)));

    logActivity("edit", "client", updatedClient.id, updatedClient.name, diff);

    return updatedClient;
  };

  const deleteClientAction = async (id: string): Promise<void> => {
    const existing = clients.find((c) => c.id === id);
    if (!existing) return;

    setClients((prev) => prev.filter((c) => c.id !== id));

    logActivity("delete", "client", existing.id, existing.name, [
      `Deleted client: ${existing.name} (${existing.type})`,
    ]);
  };

  // Sync property status with deal stages
  const handleDealPropertySync = (
    dealPropertyId: string,
    newStage: DealStage
  ) => {
    if (newStage === "Closed") {
      setProperties((prev) =>
        prev.map((p) =>
          p.id === dealPropertyId
            ? { ...p, status: "Sold", updated_at: new Date().toISOString() }
            : p
        )
      );
    } else if (newStage === "Cancelled") {
      setProperties((prev) =>
        prev.map((p) =>
          p.id === dealPropertyId
            ? { ...p, status: "Available", updated_at: new Date().toISOString() }
            : p
        )
      );
    } else if (newStage !== "Inquiry") {
      setProperties((prev) =>
        prev.map((p) =>
          p.id === dealPropertyId
            ? { ...p, status: "In Progress", updated_at: new Date().toISOString() }
            : p
        )
      );
    }
  };

  const addDealAction = async (
    dealData: Omit<Deal, "id" | "created_at" | "updated_at" | "created_by" | "updated_by">
  ): Promise<Deal> => {
    const now = new Date().toISOString();
    const prop = properties.find((p) => p.id === dealData.property_id);
    const buyer = clients.find((c) => c.id === dealData.buyer_id);
    const closingUser = users.find((u) => u.id === dealData.closing_member_id);

    const newDeal: Deal = {
      ...dealData,
      property_title: dealData.property_title || (prop ? `${prop.code ? `[${prop.code}] ` : ""}${prop.title}` : "Property Asset"),
      buyer_name: buyer?.name || "Buyer",
      closing_member_name: closingUser?.name || "Team Member",
      id: `deal-${Date.now()}`,
      created_by: currentUser?.id || "user-1",
      created_by_name: currentUser?.name || "Team Member",
      updated_by: currentUser?.id || "user-1",
      updated_by_name: currentUser?.name || "Team Member",
      created_at: now,
      updated_at: now,
    };

    setDeals((prev) => [newDeal, ...prev]);

    handleDealPropertySync(newDeal.property_id, newDeal.stage);

    logActivity("create", "deal", newDeal.id, `${newDeal.property_title} - ${newDeal.buyer_name}`, [
      `Created deal in stage: ${newDeal.stage}`,
      `Agreed Price: NPR ${newDeal.agreed_price.toLocaleString()}`,
      `Commission: ${newDeal.commission_percent}% (NPR ${newDeal.commission_amount.toLocaleString()})`,
    ]);

    return newDeal;
  };

  const updateDealAction = async (id: string, dealData: Partial<Deal>): Promise<Deal> => {
    const existing = deals.find((d) => d.id === id);
    if (!existing) throw new Error("Deal not found");

    const now = new Date().toISOString();
    const closingUser = dealData.closing_member_id
      ? users.find((u) => u.id === dealData.closing_member_id)
      : undefined;

    const updatedDeal: Deal = {
      ...existing,
      ...dealData,
      closing_member_name: closingUser ? closingUser.name : existing.closing_member_name,
      updated_by: currentUser?.id || existing.updated_by,
      updated_by_name: currentUser?.name || existing.updated_by_name,
      updated_at: now,
    };

    const diff = getDealDiff(existing, updatedDeal);
    const isStageChange = existing.stage !== updatedDeal.stage;

    setDeals((prev) => prev.map((d) => (d.id === id ? updatedDeal : d)));

    if (isStageChange) {
      handleDealPropertySync(updatedDeal.property_id, updatedDeal.stage);
    }

    logActivity(
      isStageChange ? "status_change" : "edit",
      "deal",
      updatedDeal.id,
      `${updatedDeal.property_title} - ${updatedDeal.buyer_name}`,
      diff
    );

    return updatedDeal;
  };

  const changeDealStage = async (id: string, newStage: DealStage): Promise<Deal> => {
    return updateDealAction(id, { stage: newStage });
  };

  const deleteDealAction = async (id: string): Promise<void> => {
    const existing = deals.find((d) => d.id === id);
    if (!existing) return;

    setProperties((prev) =>
      prev.map((p) =>
        p.id === existing.property_id ? { ...p, status: "Available" } : p
      )
    );

    setDeals((prev) => prev.filter((d) => d.id !== id));

    logActivity(
      "delete",
      "deal",
      existing.id,
      `${existing.property_title} - ${existing.buyer_name}`,
      [`Deal removed. Property returned to Available status.`]
    );
  };

  const addExpenseAction = async (
    expenseData: Omit<Expense, "id" | "created_at" | "updated_at" | "created_by" | "updated_by">
  ): Promise<Expense> => {
    const now = new Date().toISOString();
    const newExpense: Expense = {
      ...expenseData,
      id: `exp-${Date.now()}`,
      created_by: currentUser?.id || "user-1",
      created_by_name: currentUser?.name || "Team Member",
      updated_by: currentUser?.id || "user-1",
      updated_by_name: currentUser?.name || "Team Member",
      created_at: now,
      updated_at: now,
    };

    setExpenses((prev) => [newExpense, ...prev]);

    logActivity("create", "expense", newExpense.id, `${newExpense.category} - ${newExpense.note}`, [
      `Category: ${newExpense.category}`,
      `Amount: NPR ${newExpense.amount.toLocaleString()}`,
      `Date: ${newExpense.date}`,
      `Note: ${newExpense.note}`,
    ]);

    return newExpense;
  };

  const updateExpenseAction = async (id: string, expenseData: Partial<Expense>): Promise<Expense> => {
    const existing = expenses.find((e) => e.id === id);
    if (!existing) throw new Error("Expense record not found");

    const now = new Date().toISOString();
    const updated: Expense = {
      ...existing,
      ...expenseData,
      updated_by: currentUser?.id || existing.updated_by,
      updated_by_name: currentUser?.name || existing.updated_by_name,
      updated_at: now,
    };

    setExpenses((prev) => prev.map((e) => (e.id === id ? updated : e)));

    logActivity("edit", "expense", updated.id, `${updated.category} - ${updated.note}`, [
      `Updated ${updated.type || "expense"}: NPR ${updated.amount.toLocaleString()} (${updated.category})`,
    ]);

    return updated;
  };

  const deleteExpenseAction = async (id: string): Promise<void> => {
    const existing = expenses.find((e) => e.id === id);
    if (!existing) return;

    setExpenses((prev) => prev.filter((e) => e.id !== id));

    logActivity("delete", "expense", existing.id, `${existing.category} - ${existing.note}`, [
      `Deleted expense of NPR ${existing.amount.toLocaleString()} (${existing.category})`,
    ]);
  };

  // Schedule Actions (Weekly Schedules & Plans)
  const addScheduleAction = async (
    scheduleData: Omit<WeeklyScheduleItem, "id" | "created_at" | "updated_at" | "created_by" | "created_by_name" | "week_cycle_id">
  ): Promise<WeeklyScheduleItem> => {
    const now = new Date().toISOString();
    const cycle = getWeekCycleInfo().cycleId;
    const assignedUser = scheduleData.assigned_to
      ? users.find((u) => u.id === scheduleData.assigned_to)
      : undefined;

    const newSchedule: WeeklyScheduleItem = {
      ...scheduleData,
      assigned_to_name: assignedUser ? assignedUser.name : scheduleData.assigned_to_name,
      id: `sched-${Date.now()}`,
      week_cycle_id: cycle,
      created_by: currentUser?.id || "user-1",
      created_by_name: currentUser?.name || "Team Member",
      created_at: now,
      updated_at: now,
    };

    setSchedules((prev) => [newSchedule, ...prev]);

    logActivity("create", "schedule", newSchedule.id, `${newSchedule.day}: ${newSchedule.title}`, [
      `Logged weekly plan for ${newSchedule.day} (${newSchedule.category})`,
      newSchedule.time ? `Scheduled at: ${newSchedule.time}` : "",
      newSchedule.property_code ? `Property: [${newSchedule.property_code}]` : "",
    ].filter(Boolean));

    return newSchedule;
  };

  const updateScheduleAction = async (
    id: string,
    scheduleData: Partial<WeeklyScheduleItem>
  ): Promise<WeeklyScheduleItem> => {
    const existing = schedules.find((s) => s.id === id);
    if (!existing) throw new Error("Schedule item not found");

    const now = new Date().toISOString();
    const assignedUser = scheduleData.assigned_to
      ? users.find((u) => u.id === scheduleData.assigned_to)
      : undefined;

    const updated: WeeklyScheduleItem = {
      ...existing,
      ...scheduleData,
      assigned_to_name: assignedUser ? assignedUser.name : (scheduleData.assigned_to_name || existing.assigned_to_name),
      updated_at: now,
    };

    setSchedules((prev) => prev.map((s) => (s.id === id ? updated : s)));

    logActivity("edit", "schedule", updated.id, `${updated.day}: ${updated.title}`, [
      `Updated plan: ${updated.title}`,
      `Completed: ${updated.completed ? "Yes" : "No"}`,
    ]);

    return updated;
  };

  const toggleScheduleCompleteAction = async (id: string): Promise<void> => {
    const existing = schedules.find((s) => s.id === id);
    if (!existing) return;

    const updated: WeeklyScheduleItem = {
      ...existing,
      completed: !existing.completed,
      updated_at: new Date().toISOString(),
    };

    setSchedules((prev) => prev.map((s) => (s.id === id ? updated : s)));

    logActivity("status_change", "schedule", updated.id, `${updated.day}: ${updated.title}`, [
      `Marked schedule as ${updated.completed ? "COMPLETED" : "PENDING"}`,
    ]);
  };

  const deleteScheduleAction = async (id: string): Promise<void> => {
    const existing = schedules.find((s) => s.id === id);
    if (!existing) return;

    setSchedules((prev) => prev.filter((s) => s.id !== id));

    logActivity("delete", "schedule", existing.id, `${existing.day}: ${existing.title}`, [
      `Removed weekly schedule: ${existing.title}`,
    ]);
  };

  const clearWeeklyScheduleAction = async (cycleId?: string): Promise<void> => {
    const targetCycle = cycleId || getWeekCycleInfo().cycleId;
    setSchedules((prev) => prev.filter((s) => s.week_cycle_id !== targetCycle));

    logActivity("delete", "schedule", `clear-${targetCycle}`, "Weekly Calendar Reset", [
      `Cleared weekly schedule for cycle ${targetCycle} to blank state`,
    ]);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        teamSettings,
        isConfiguredWithSupabase: isConfigured,
        properties,
        clients,
        deals,
        expenses,
        activityLogs,
        schedules,
        login,
        signInWithGoogle,
        signup,
        logout,
        resetAllData,
        changePassword,
        resetPasswordByEmail,
        removeUser,
        updateTeamCode,
        addProperty,
        updateProperty,
        deleteProperty,
        addClient: addClientAction,
        updateClient: updateClientAction,
        deleteClient: deleteClientAction,
        addDeal: addDealAction,
        updateDeal: updateDealAction,
        changeDealStage,
        deleteDeal: deleteDealAction,
        addExpense: addExpenseAction,
        updateExpense: updateExpenseAction,
        deleteExpense: deleteExpenseAction,
        addSchedule: addScheduleAction,
        updateSchedule: updateScheduleAction,
        deleteSchedule: deleteScheduleAction,
        toggleScheduleComplete: toggleScheduleCompleteAction,
        clearWeeklySchedule: clearWeeklyScheduleAction,
        logActivity,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
