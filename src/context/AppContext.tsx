"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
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
const CURRENT_STORAGE_VERSION = "npp_v6_supabase_sync";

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

// Cleaners for Supabase PostgreSQL schema compatibility with safe non-null defaults
function cleanPropertyForSupabase(p: Property) {
  return {
    id: p.id,
    code: p.code || "NPL001",
    title: p.title || "Untitled Property",
    type: p.type || "Land",
    purpose: p.purpose || "Sale",
    municipality: p.municipality || "Kathmandu Metropolitan City",
    ward: p.ward || "1",
    kitta_number: p.kitta_number || "N/A",
    area_unit: p.area_unit || "rapd",
    area_ropani: Number(p.area_ropani) || 0,
    area_aana: Number(p.area_aana) || 0,
    area_paisa: Number(p.area_paisa) || 0,
    area_daam: Number(p.area_daam) || 0,
    area_sqft: Number(p.area_sqft) || 0,
    road_width: p.road_width || "16 ft pitched",
    facing: p.facing || "East",
    asking_price: Number(p.asking_price) || 0,
    owner_id: p.owner_id || null,
    owner_name: p.owner_name || "Direct Owner",
    owner_phone: p.owner_phone || null,
    owner_alternate_phone: p.owner_alternate_phone || null,
    lalpurja_status: p.lalpurja_status || "Available",
    notes: p.notes || "",
    status: p.status || "Available",
    google_maps_link: p.google_maps_link || null,
    photos: Array.isArray(p.photos) ? p.photos : [],
    photo_links: p.photo_links || null,
    video_link: p.video_link || null,
    created_by: p.created_by || "user-1",
    created_by_name: p.created_by_name || "Admin",
    updated_by: p.updated_by || "user-1",
    updated_by_name: p.updated_by_name || "Admin",
    created_at: p.created_at || new Date().toISOString(),
    updated_at: p.updated_at || new Date().toISOString(),
  };
}

function cleanClientForSupabase(c: Client) {
  return {
    id: c.id,
    name: c.name || "Client",
    phone: c.phone || "9800000000",
    email: c.email || null,
    type: c.type || "Buyer",
    budget: c.budget ? Number(c.budget) : null,
    lead_source: c.lead_source || "Walk-in",
    assigned_to: c.assigned_to || null,
    assigned_to_name: c.assigned_to_name || null,
    next_follow_up: c.next_follow_up && c.next_follow_up.trim() ? c.next_follow_up.trim() : null,
    notes: c.notes || "",
    created_by: c.created_by || "user-1",
    created_by_name: c.created_by_name || "Admin",
    updated_by: c.updated_by || "user-1",
    updated_by_name: c.updated_by_name || "Admin",
    created_at: c.created_at || new Date().toISOString(),
    updated_at: c.updated_at || new Date().toISOString(),
  };
}

function cleanDealForSupabase(d: Deal) {
  return {
    id: d.id,
    property_id: d.property_id || "prop-general",
    property_title: d.property_title || "General Property",
    buyer_id: d.buyer_id || "client-general",
    buyer_name: d.buyer_name || "Direct Buyer",
    stage: d.stage || "Inquiry",
    agreed_price: Number(d.agreed_price) || 0,
    token_amount: Number(d.token_amount) || 0,
    commission_percent: Number(d.commission_percent) || 2.0,
    commission_amount: Number(d.commission_amount) || 0,
    commission_splits: Array.isArray(d.commission_splits) ? d.commission_splits : [],
    closing_member_id: d.closing_member_id || null,
    closing_member_name: d.closing_member_name || null,
    checklist: d.checklist || {
      lalpurja_copy: false,
      citizenship_copy: false,
      tax_clearance: false,
      trace_map: false,
      agreement: false,
    },
    document_photos: Array.isArray(d.document_photos) ? d.document_photos : [],
    notes: d.notes || "",
    created_by: d.created_by || "user-1",
    created_by_name: d.created_by_name || "Admin",
    updated_by: d.updated_by || "user-1",
    updated_by_name: d.updated_by_name || "Admin",
    created_at: d.created_at || new Date().toISOString(),
    updated_at: d.updated_at || new Date().toISOString(),
  };
}

function cleanExpenseForSupabase(e: Expense) {
  return {
    id: e.id,
    category: e.category || "other",
    amount: Number(e.amount) || 0,
    date: e.date && e.date.trim() ? e.date.trim() : new Date().toISOString().split("T")[0],
    note: e.note || "General Transaction",
    type: e.type || "expense",
    account: e.account || "company",
    payment_method: e.payment_method || "Bank Transfer",
    deal_id: e.deal_id || null,
    deal_title: e.deal_title || null,
    is_automated: Boolean(e.is_automated),
    created_by: e.created_by || "user-1",
    created_by_name: e.created_by_name || "Admin",
    updated_by: e.updated_by || "user-1",
    updated_by_name: e.updated_by_name || "Admin",
    created_at: e.created_at || new Date().toISOString(),
    updated_at: e.updated_at || new Date().toISOString(),
  };
}

function cleanScheduleForSupabase(s: WeeklyScheduleItem) {
  return {
    id: s.id,
    title: s.title || "Weekly Schedule Item",
    day: s.day || "Sunday",
    date: s.date && s.date.trim() ? s.date.trim() : null,
    time: s.time || null,
    category: s.category || "Site Visit",
    assigned_to: s.assigned_to || null,
    assigned_to_name: s.assigned_to_name || null,
    property_id: s.property_id || null,
    property_code: s.property_code || null,
    property_title: s.property_title || null,
    client_id: s.client_id || null,
    client_name: s.client_name || null,
    location: s.location || null,
    notes: s.notes || "",
    completed: Boolean(s.completed),
    priority: s.priority || "medium",
    week_cycle_id: s.week_cycle_id,
    created_by: s.created_by || "user-1",
    created_by_name: s.created_by_name || "Admin",
    created_at: s.created_at || new Date().toISOString(),
    updated_at: s.updated_at || new Date().toISOString(),
  };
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

// Generate a STABLE user ID from email so the same person always gets the same ID
// across different devices and sessions
function stableUserId(email: string): string {
  // Simple deterministic hash from email
  let hash = 0;
  for (let i = 0; i < email.length; i++) {
    hash = (hash << 5) - hash + email.charCodeAt(i);
    hash |= 0;
  }
  return `user-${Math.abs(hash).toString(36)}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const stored = getStoredItem<UserProfile | null>(STORAGE_KEYS.USER, null);
    if (!stored) return null;
    return { ...stored, role: "admin", name: stored.name || "Admin" };
  });

  const [users, setUsers] = useState<UserProfile[]>(() => {
    return getStoredItem<UserProfile[]>(STORAGE_KEYS.USERS, initialUsers);
  });

  const [teamSettings, setTeamSettings] = useState<TeamSettings>(() =>
    getStoredItem(STORAGE_KEYS.SETTINGS, initialTeamSettings)
  );

  const [properties, setProperties] = useState<Property[]>(() => {
    // Start empty — Supabase will load the real shared data.
    // This prevents stale localStorage from one device overwriting cloud data.
    return [];
  });

  const [clients, setClients] = useState<Client[]>([]);

  const [deals, setDeals] = useState<Deal[]>([]);

  const [rawExpenses, setRawExpenses] = useState<Expense[]>([]);

  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  const [schedules, setSchedules] = useState<WeeklyScheduleItem[]>([]);

  const isConfigured = isSupabaseConfigured();

  // PERSONAL FINANCE PRIVACY FILTER:
  // - Nepal Prime Properties company finance is visible to EVERYONE in the team.
  // - Personal finance (account === 'personal') is strictly visible ONLY to the user who created it.
  const expenses = useMemo(() => {
    return rawExpenses.filter((e) => {
      const acc = e.account || "company";
      if (acc === "company") return true;

      // Personal finance: strictly private
      if (!currentUser) return false;
      const currentId = (currentUser.id || "").toLowerCase();
      const currentEmail = (currentUser.email || "").toLowerCase();
      const currentName = (currentUser.name || "").toLowerCase();
      const createdBy = (e.created_by || "").toLowerCase();
      const createdByName = (e.created_by_name || "").toLowerCase();

      return (
        (currentId && createdBy === currentId) ||
        (currentEmail && createdBy === currentEmail) ||
        (currentEmail && createdByName.includes(currentEmail)) ||
        (currentName && createdByName === currentName)
      );
    });
  }, [rawExpenses, currentUser]);

  // Sync only user session & settings to localStorage (NOT shared data — Supabase is source of truth for that)
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(teamSettings));
      if (currentUser) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(STORAGE_KEYS.USER);
      }
    } catch (err) {
      console.warn("Could not persist to localStorage:", err);
    }
  }, [teamSettings, currentUser]);

  // SUPABASE CLOUD SYNC & REALTIME SUBSCRIPTION
  useEffect(() => {
    if (!isConfigured) return;

    const supabase = createClient();
    if (!supabase) return;

    let isMounted = true;

    async function loadCloudData() {
      const client = createClient();
      if (!client) return;

      try {
        const [
          propsRes,
          clientsRes,
          dealsRes,
          expensesRes,
          logsRes,
          schedulesRes,
          settingsRes,
          profilesRes,
        ] = await Promise.all([
          client.from("properties").select("*").order("created_at", { ascending: false }),
          client.from("clients").select("*").order("created_at", { ascending: false }),
          client.from("deals").select("*").order("created_at", { ascending: false }),
          client.from("expenses").select("*").order("created_at", { ascending: false }),
          client.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(250),
          client.from("weekly_schedules").select("*").order("created_at", { ascending: false }),
          client.from("team_settings").select("*").limit(1).maybeSingle(),
          client.from("profiles").select("*").order("created_at", { ascending: true }),
        ]);

        if (!isMounted) return;

        // ALWAYS use Supabase as the source of truth for shared data.
        // Only fall back to local storage if Supabase returns nothing at all.

        // 1. Properties — Supabase is truth
        const remoteProps = propsRes.data || [];
        if (remoteProps.length > 0) {
          setProperties(remoteProps);
        } else {
          // Nothing in Supabase yet — migrate local data up
          const localProps = getStoredItem<Property[]>(STORAGE_KEYS.PROPERTIES, []);
          if (localProps.length > 0) {
            console.log("Migrating local properties to cloud:", localProps.length);
            await client.from("properties").upsert(localProps.map(cleanPropertyForSupabase));
            setProperties(localProps);
          }
        }

        // 2. Clients — Supabase is truth
        const remoteClients = clientsRes.data || [];
        if (remoteClients.length > 0) {
          setClients(remoteClients);
        } else {
          const localClients = getStoredItem<Client[]>(STORAGE_KEYS.CLIENTS, []);
          if (localClients.length > 0) {
            await client.from("clients").upsert(localClients.map(cleanClientForSupabase));
            setClients(localClients);
          }
        }

        // 3. Deals — Supabase is truth
        const remoteDeals = dealsRes.data || [];
        if (remoteDeals.length > 0) {
          setDeals(remoteDeals);
        } else {
          const localDeals = getStoredItem<Deal[]>(STORAGE_KEYS.DEALS, []);
          if (localDeals.length > 0) {
            await client.from("deals").upsert(localDeals.map(cleanDealForSupabase));
            setDeals(localDeals);
          }
        }

        // 4. Expenses — Supabase is truth
        const remoteExpenses = expensesRes.data || [];
        if (remoteExpenses.length > 0) {
          setRawExpenses(remoteExpenses);
        } else {
          const localExpenses = getStoredItem<Expense[]>(STORAGE_KEYS.EXPENSES, []);
          if (localExpenses.length > 0) {
            await client.from("expenses").upsert(localExpenses.map(cleanExpenseForSupabase));
            setRawExpenses(localExpenses);
          }
        }

        // 5. Activity Logs — Supabase is truth
        const remoteLogs = logsRes.data || [];
        if (remoteLogs.length > 0) {
          setActivityLogs(remoteLogs);
        } else {
          const localLogs = getStoredItem<ActivityLog[]>(STORAGE_KEYS.LOGS, []);
          if (localLogs.length > 0) {
            await client.from("activity_logs").upsert(localLogs);
            setActivityLogs(localLogs);
          }
        }

        // 6. Schedules — Supabase is truth
        const remoteScheds = schedulesRes.data || [];
        if (remoteScheds.length > 0) {
          setSchedules(remoteScheds);
        } else {
          const localScheds = getStoredItem<WeeklyScheduleItem[]>(STORAGE_KEYS.SCHEDULES, []);
          if (localScheds.length > 0) {
            await client.from("weekly_schedules").upsert(localScheds.map(cleanScheduleForSupabase));
            setSchedules(localScheds);
          }
        }

        if (settingsRes.data) {
          setTeamSettings(settingsRes.data);
        }

        if (profilesRes.data && profilesRes.data.length > 0) {
          setUsers(profilesRes.data);
        }
      } catch (err) {
        console.error("Supabase initial cloud fetch error:", err);
      }
    }

    loadCloudData();

    // Subscribe to Realtime Postgres Changes across all operational tables
    const channel = supabase
      .channel("npp-realtime-sync")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "properties" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const row = payload.new as Property;
            setProperties((prev) => (prev.some((p) => p.id === row.id) ? prev : [row, ...prev]));
          } else if (payload.eventType === "UPDATE") {
            const row = payload.new as Property;
            setProperties((prev) => prev.map((p) => (p.id === row.id ? row : p)));
          } else if (payload.eventType === "DELETE") {
            const oldId = payload.old.id;
            setProperties((prev) => prev.filter((p) => p.id !== oldId));
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "clients" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const row = payload.new as Client;
            setClients((prev) => (prev.some((c) => c.id === row.id) ? prev : [row, ...prev]));
          } else if (payload.eventType === "UPDATE") {
            const row = payload.new as Client;
            setClients((prev) => prev.map((c) => (c.id === row.id ? row : c)));
          } else if (payload.eventType === "DELETE") {
            const oldId = payload.old.id;
            setClients((prev) => prev.filter((c) => c.id !== oldId));
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "deals" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const row = payload.new as Deal;
            setDeals((prev) => (prev.some((d) => d.id === row.id) ? prev : [row, ...prev]));
          } else if (payload.eventType === "UPDATE") {
            const row = payload.new as Deal;
            setDeals((prev) => prev.map((d) => (d.id === row.id ? row : d)));
          } else if (payload.eventType === "DELETE") {
            const oldId = payload.old.id;
            setDeals((prev) => prev.filter((d) => d.id !== oldId));
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "expenses" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const row = payload.new as Expense;
            setRawExpenses((prev) => (prev.some((e) => e.id === row.id) ? prev : [row, ...prev]));
          } else if (payload.eventType === "UPDATE") {
            const row = payload.new as Expense;
            setRawExpenses((prev) => prev.map((e) => (e.id === row.id ? row : e)));
          } else if (payload.eventType === "DELETE") {
            const oldId = payload.old.id;
            setRawExpenses((prev) => prev.filter((e) => e.id !== oldId));
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "weekly_schedules" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const row = payload.new as WeeklyScheduleItem;
            setSchedules((prev) => (prev.some((s) => s.id === row.id) ? prev : [row, ...prev]));
          } else if (payload.eventType === "UPDATE") {
            const row = payload.new as WeeklyScheduleItem;
            setSchedules((prev) => prev.map((s) => (s.id === row.id ? row : s)));
          } else if (payload.eventType === "DELETE") {
            const oldId = payload.old.id;
            setSchedules((prev) => prev.filter((s) => s.id !== oldId));
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "activity_logs" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const row = payload.new as ActivityLog;
            setActivityLogs((prev) => (prev.some((l) => l.id === row.id) ? prev : [row, ...prev]));
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "team_settings" },
        (payload) => {
          if (payload.eventType === "UPDATE") {
            const row = payload.new as TeamSettings;
            setTeamSettings(row);
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "profiles" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const row = payload.new as UserProfile;
            setUsers((prev) => (prev.some((u) => u.id === row.id) ? prev : [...prev, row]));
          } else if (payload.eventType === "UPDATE") {
            const row = payload.new as UserProfile;
            setUsers((prev) => prev.map((u) => (u.id === row.id ? row : u)));
          } else if (payload.eventType === "DELETE") {
            const oldId = payload.old.id;
            setUsers((prev) => prev.filter((u) => u.id !== oldId));
          }
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, [isConfigured]);

  // Activity Logger Helper (shared across whole team)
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
          supabase.from("activity_logs").insert([newLog]).then();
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

    const usernamePart = trimmedEmail.split("@")[0].replace(/[._-]/g, " ");
    const formattedName =
      usernamePart
        .split(" ")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ") || "Admin";

    // Use stable ID derived from email so same person always has the same ID
    const stableId = stableUserId(trimmedEmail);

    const loggedUser: UserProfile = {
      id: stableId,
      name: formattedName,
      email: trimmedEmail,
      role: "admin",
      password: trimmedPassword,
      created_at: new Date().toISOString(),
    };

    setUsers((prev) => {
      const exists = prev.some((u) => u.email.toLowerCase() === trimmedEmail);
      return exists
        ? prev.map((u) => (u.email.toLowerCase() === trimmedEmail ? { ...u, id: stableId, name: formattedName } : u))
        : [...prev, loggedUser];
    });
    setCurrentUser(loggedUser);

    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(loggedUser));
      localStorage.setItem(STORAGE_KEYS.PASSWORD, trimmedPassword);
    }

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        supabase.from("profiles").upsert([
          {
            id: stableId,
            email: loggedUser.email,
            name: loggedUser.name,
            role: loggedUser.role,
            updated_at: new Date().toISOString(),
          },
        ]).then();
        // Reload all shared data from Supabase after login
        supabase.from("properties").select("*").order("created_at", { ascending: false }).then(({ data }) => { if (data && data.length > 0) setProperties(data); });
        supabase.from("clients").select("*").order("created_at", { ascending: false }).then(({ data }) => { if (data && data.length > 0) setClients(data); });
        supabase.from("deals").select("*").order("created_at", { ascending: false }).then(({ data }) => { if (data && data.length > 0) setDeals(data); });
        supabase.from("expenses").select("*").order("created_at", { ascending: false }).then(({ data }) => { if (data && data.length > 0) setRawExpenses(data); });
        supabase.from("weekly_schedules").select("*").order("created_at", { ascending: false }).then(({ data }) => { if (data && data.length > 0) setSchedules(data); });
        supabase.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(250).then(({ data }) => { if (data && data.length > 0) setActivityLogs(data); });
        supabase.from("profiles").select("*").then(({ data }) => { if (data && data.length > 0) setUsers(data); });
      }
    }

    logActivity(
      "create",
      "user",
      loggedUser.id,
      loggedUser.name,
      [`Team member signed in with Gmail: ${trimmedEmail}`]
    );

    return { success: true };
  };

  // AUTH: Sign in with Google
  const signInWithGoogle = async (
    googleProfile?: { name: string; email: string; avatarUrl?: string }
  ): Promise<{ success: boolean; error?: string }> => {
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

    const role: "admin" | "member" = users.length === 0 ? "admin" : "member";
    const newUserId = stableUserId(trimmedEmail);
    const displayName = googleProfile?.name?.trim() || trimmedEmail.split("@")[0].replace(/[._-]/g, " ");
    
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

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        supabase.from("profiles").upsert([
          {
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
            role: newUser.role,
            updated_at: new Date().toISOString(),
          },
        ]).then();
        // Reload all shared data from Supabase after login
        supabase.from("properties").select("*").order("created_at", { ascending: false }).then(({ data }) => { if (data && data.length > 0) setProperties(data); });
        supabase.from("clients").select("*").order("created_at", { ascending: false }).then(({ data }) => { if (data && data.length > 0) setClients(data); });
        supabase.from("deals").select("*").order("created_at", { ascending: false }).then(({ data }) => { if (data && data.length > 0) setDeals(data); });
        supabase.from("expenses").select("*").order("created_at", { ascending: false }).then(({ data }) => { if (data && data.length > 0) setRawExpenses(data); });
        supabase.from("weekly_schedules").select("*").order("created_at", { ascending: false }).then(({ data }) => { if (data && data.length > 0) setSchedules(data); });
        supabase.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(250).then(({ data }) => { if (data && data.length > 0) setActivityLogs(data); });
        supabase.from("profiles").select("*").then(({ data }) => { if (data && data.length > 0) setUsers(data); });
      }
    }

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
    setRawExpenses([]);
    setActivityLogs([]);
    setSchedules([]);
    setCurrentUser(null);
    if (typeof window !== "undefined") {
      Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
      localStorage.setItem(STORAGE_VERSION_KEY, CURRENT_STORAGE_VERSION);
    }
  };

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
    const newUserId = stableUserId(trimmedEmail);

    const newUser: UserProfile = {
      id: newUserId,
      email: trimmedEmail,
      name: name.trim(),
      role,
      created_at: new Date().toISOString(),
    };

    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);

    if (isConfigured) {
      try {
        const supabase = createClient();
        if (supabase) {
          supabase.from("profiles").upsert([
            {
              id: newUser.id,
              email: newUser.email,
              name: newUser.name,
              role: newUser.role,
              updated_at: new Date().toISOString(),
            },
          ]).then();
        }
      } catch (err: unknown) {
        console.error("Supabase signup error:", err);
      }
    }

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

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        supabase.from("profiles").delete().eq("id", userId).then();
      }
    }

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
    const updatedSettings = {
      ...teamSettings,
      team_access_code: cleanCode,
      updated_at: new Date().toISOString(),
      updated_by: currentUser.id,
    };
    setTeamSettings(updatedSettings);

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        supabase.from("team_settings").upsert([updatedSettings]).then();
      }
    }

    logActivity("edit", "settings", "team_access_code", "Team Access Code", [
      `Team Access Code updated from "${oldCode}" to "${cleanCode}" by Admin ${currentUser.name}`,
    ]);

    return { success: true };
  };

  // PROPERTIES ACTIONS (Visible to everyone)
  const addProperty = async (
    propertyData: Omit<Property, "id" | "created_at" | "updated_at" | "created_by" | "updated_by">
  ): Promise<Property> => {
    const now = new Date().toISOString();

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
      id: `prop-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      created_by: currentUser?.id || "user-1",
      created_by_name: currentUser?.name || "Team Member",
      updated_by: currentUser?.id || "user-1",
      updated_by_name: currentUser?.name || "Team Member",
      created_at: now,
      updated_at: now,
    };

    setProperties((prev) => [newProperty, ...prev]);

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        await supabase.from("properties").upsert([cleanPropertyForSupabase(newProperty)]);
      }
    }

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

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        await supabase.from("properties").upsert([cleanPropertyForSupabase(updatedProperty)]);
      }
    }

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

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        await supabase.from("properties").delete().eq("id", id);
      }
    }

    logActivity("delete", "property", existing.id, existing.title, [
      `Deleted property: ${existing.title} (Asking Price: NPR ${existing.asking_price.toLocaleString()})`,
    ]);
  };

  // CLIENTS ACTIONS (Visible to everyone)
  const addClientAction = async (
    clientData: Omit<Client, "id" | "created_at" | "updated_at" | "created_by" | "updated_by">
  ): Promise<Client> => {
    const now = new Date().toISOString();
    const assignedUser = users.find((u) => u.id === clientData.assigned_to);

    const newClient: Client = {
      ...clientData,
      assigned_to_name: assignedUser?.name || "Unassigned",
      id: `client-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      created_by: currentUser?.id || "user-1",
      created_by_name: currentUser?.name || "Team Member",
      updated_by: currentUser?.id || "user-1",
      updated_by_name: currentUser?.name || "Team Member",
      created_at: now,
      updated_at: now,
    };

    setClients((prev) => [newClient, ...prev]);

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        await supabase.from("clients").upsert([cleanClientForSupabase(newClient)]);
      }
    }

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

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        await supabase.from("clients").upsert([cleanClientForSupabase(updatedClient)]);
      }
    }

    logActivity("edit", "client", updatedClient.id, updatedClient.name, diff);

    return updatedClient;
  };

  const deleteClientAction = async (id: string): Promise<void> => {
    const existing = clients.find((c) => c.id === id);
    if (!existing) return;

    setClients((prev) => prev.filter((c) => c.id !== id));

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        await supabase.from("clients").delete().eq("id", id);
      }
    }

    logActivity("delete", "client", existing.id, existing.name, [
      `Deleted client: ${existing.name} (${existing.type})`,
    ]);
  };

  // Sync property status with deal stages
  const handleDealPropertySync = (
    dealPropertyId: string,
    newStage: DealStage
  ) => {
    let newStatus: Property["status"] = "In Progress";
    if (newStage === "Closed") {
      newStatus = "Sold";
    } else if (newStage === "Cancelled") {
      newStatus = "Available";
    }

    setProperties((prev) =>
      prev.map((p) => {
        if (p.id === dealPropertyId) {
          const updated = { ...p, status: newStatus, updated_at: new Date().toISOString() };
          if (isConfigured) {
            const supabase = createClient();
            if (supabase) supabase.from("properties").update({ status: newStatus, updated_at: updated.updated_at }).eq("id", dealPropertyId).then();
          }
          return updated;
        }
        return p;
      })
    );
  };

  // DEALS ACTIONS (Visible to everyone)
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
      id: `deal-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      created_by: currentUser?.id || "user-1",
      created_by_name: currentUser?.name || "Team Member",
      updated_by: currentUser?.id || "user-1",
      updated_by_name: currentUser?.name || "Team Member",
      created_at: now,
      updated_at: now,
    };

    setDeals((prev) => [newDeal, ...prev]);

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        await supabase.from("deals").upsert([cleanDealForSupabase(newDeal)]);
      }
    }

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

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        await supabase.from("deals").upsert([cleanDealForSupabase(updatedDeal)]);
      }
    }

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

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        await supabase.from("deals").delete().eq("id", id);
      }
    }

    logActivity(
      "delete",
      "deal",
      existing.id,
      `${existing.property_title} - ${existing.buyer_name}`,
      [`Deal removed. Property returned to Available status.`]
    );
  };

  // EXPENSES & FINANCE ACTIONS
  // Company transactions are visible to all; personal are private to creator
  const addExpenseAction = async (
    expenseData: Omit<Expense, "id" | "created_at" | "updated_at" | "created_by" | "updated_by">
  ): Promise<Expense> => {
    const now = new Date().toISOString();
    const account = expenseData.account || "company";
    const newExpense: Expense = {
      ...expenseData,
      account,
      type: expenseData.type || "expense",
      id: `exp-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      created_by: currentUser?.id || currentUser?.email || "user-1",
      created_by_name: currentUser?.name || "Team Member",
      updated_by: currentUser?.id || currentUser?.email || "user-1",
      updated_by_name: currentUser?.name || "Team Member",
      created_at: now,
      updated_at: now,
    };

    setRawExpenses((prev) => [newExpense, ...prev]);

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        await supabase.from("expenses").upsert([cleanExpenseForSupabase(newExpense)]);
      }
    }

    // Only log activity publicly if it is a company transaction, maintaining personal privacy
    if (account === "company") {
      logActivity("create", "expense", newExpense.id, `${newExpense.category} - ${newExpense.note}`, [
        `Account: Company (Nepal Prime Properties)`,
        `Category: ${newExpense.category}`,
        `Amount: NPR ${newExpense.amount.toLocaleString()}`,
        `Date: ${newExpense.date}`,
        `Note: ${newExpense.note}`,
      ]);
    }

    return newExpense;
  };

  const updateExpenseAction = async (id: string, expenseData: Partial<Expense>): Promise<Expense> => {
    const existing = rawExpenses.find((e) => e.id === id);
    if (!existing) throw new Error("Expense record not found");

    const now = new Date().toISOString();
    const updated: Expense = {
      ...existing,
      ...expenseData,
      updated_by: currentUser?.id || existing.updated_by,
      updated_by_name: currentUser?.name || existing.updated_by_name,
      updated_at: now,
    };

    setRawExpenses((prev) => prev.map((e) => (e.id === id ? updated : e)));

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        await supabase.from("expenses").upsert([cleanExpenseForSupabase(updated)]);
      }
    }

    if (updated.account === "company") {
      logActivity("edit", "expense", updated.id, `${updated.category} - ${updated.note}`, [
        `Updated company ${updated.type || "expense"}: NPR ${updated.amount.toLocaleString()} (${updated.category})`,
      ]);
    }

    return updated;
  };

  const deleteExpenseAction = async (id: string): Promise<void> => {
    const existing = rawExpenses.find((e) => e.id === id);
    if (!existing) return;

    setRawExpenses((prev) => prev.filter((e) => e.id !== id));

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        await supabase.from("expenses").delete().eq("id", id);
      }
    }

    if (existing.account === "company") {
      logActivity("delete", "expense", existing.id, `${existing.category} - ${existing.note}`, [
        `Deleted company transaction of NPR ${existing.amount.toLocaleString()} (${existing.category})`,
      ]);
    }
  };

  // SCHEDULE ACTIONS (Weekly Schedules & Plans - Shared across whole team)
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
      id: `sched-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      week_cycle_id: cycle,
      created_by: currentUser?.id || "user-1",
      created_by_name: currentUser?.name || "Team Member",
      created_at: now,
      updated_at: now,
    };

    setSchedules((prev) => [newSchedule, ...prev]);

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        await supabase.from("weekly_schedules").upsert([cleanScheduleForSupabase(newSchedule)]);
      }
    }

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

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        await supabase.from("weekly_schedules").upsert([cleanScheduleForSupabase(updated)]);
      }
    }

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

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        await supabase.from("weekly_schedules").update({
          completed: updated.completed,
          updated_at: updated.updated_at,
        }).eq("id", id);
      }
    }

    logActivity("status_change", "schedule", updated.id, `${updated.day}: ${updated.title}`, [
      `Marked schedule as ${updated.completed ? "COMPLETED" : "PENDING"}`,
    ]);
  };

  const deleteScheduleAction = async (id: string): Promise<void> => {
    const existing = schedules.find((s) => s.id === id);
    if (!existing) return;

    setSchedules((prev) => prev.filter((s) => s.id !== id));

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        await supabase.from("weekly_schedules").delete().eq("id", id);
      }
    }

    logActivity("delete", "schedule", existing.id, `${existing.day}: ${existing.title}`, [
      `Removed weekly schedule: ${existing.title}`,
    ]);
  };

  const clearWeeklyScheduleAction = async (cycleId?: string): Promise<void> => {
    const targetCycle = cycleId || getWeekCycleInfo().cycleId;
    setSchedules((prev) => prev.filter((s) => s.week_cycle_id !== targetCycle));

    if (isConfigured) {
      const supabase = createClient();
      if (supabase) {
        await supabase.from("weekly_schedules").delete().eq("week_cycle_id", targetCycle);
      }
    }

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
