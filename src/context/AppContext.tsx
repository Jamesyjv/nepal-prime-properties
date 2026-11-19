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
} from "@/types";
import {
  initialProperties,
  initialClients,
  initialDeals,
  initialExpenses,
  initialActivityLogs,
  initialUsers,
  initialTeamSettings,
} from "@/lib/mockData";
import { getPropertyDiff, getClientDiff, getDealDiff, getExpenseDiff } from "@/lib/diff";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

interface AppContextType {
  // Current logged in user
  currentUser: UserProfile | null;
  users: UserProfile[];
  teamSettings: TeamSettings;
  isConfiguredWithSupabase: boolean;

  // Data Collections
  properties: Property[];
  clients: Client[];
  deals: Deal[];
  expenses: Expense[];
  activityLogs: ActivityLog[];

  // Auth & Team Actions
  login: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  signup: (
    name: string,
    email: string,
    password: string,
    teamCode: string
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  changePassword: (newPassword: string) => Promise<{ success: boolean; error?: string }>;
  resetPasswordByEmail: (email: string) => Promise<{ success: boolean; error?: string }>;
  removeUser: (userId: string) => Promise<{ success: boolean; error?: string }>;
  updateTeamCode: (newCode: string) => Promise<{ success: boolean; error?: string }>;

  // Property Actions
  addProperty: (propertyData: Omit<Property, "id" | "created_at" | "updated_at" | "created_by" | "updated_by">) => Promise<Property>;
  updateProperty: (id: string, propertyData: Partial<Property>) => Promise<Property>;
  deleteProperty: (id: string) => Promise<void>;

  // Client Actions
  addClient: (clientData: Omit<Client, "id" | "created_at" | "updated_at" | "created_by" | "updated_by">) => Promise<Client>;
  updateClient: (id: string, clientData: Partial<Client>) => Promise<Client>;
  deleteClient: (id: string) => Promise<void>;

  // Deal Actions
  addDeal: (dealData: Omit<Deal, "id" | "created_at" | "updated_at" | "created_by" | "updated_by">) => Promise<Deal>;
  updateDeal: (id: string, dealData: Partial<Deal>) => Promise<Deal>;
  changeDealStage: (id: string, newStage: DealStage) => Promise<Deal>;
  deleteDeal: (id: string) => Promise<void>;

  // Expense Actions
  addExpense: (expenseData: Omit<Expense, "id" | "created_at" | "updated_at" | "created_by" | "updated_by">) => Promise<Expense>;
  deleteExpense: (id: string) => Promise<void>;

  // Activity Log
  logActivity: (
    action: ActivityLog["action"],
    record_type: ActivityLog["record_type"],
    record_id: string,
    record_name: string,
    changes: string[]
  ) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  USER: "npp_current_user",
  USERS: "npp_users",
  SETTINGS: "npp_team_settings",
  PROPERTIES: "npp_properties",
  CLIENTS: "npp_clients",
  DEALS: "npp_deals",
  EXPENSES: "npp_expenses",
  LOGS: "npp_logs",
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [users, setUsers] = useState<UserProfile[]>(initialUsers);
  const [teamSettings, setTeamSettings] = useState<TeamSettings>(initialTeamSettings);
  const [properties, setProperties] = useState<Property[]>(initialProperties);
  const [clients, setClients] = useState<Client[]>(initialClients);
  const [deals, setDeals] = useState<Deal[]>(initialDeals);
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(initialActivityLogs);
  const [isLoaded, setIsLoaded] = useState(false);

  const isConfigured = isSupabaseConfigured();

  // Load initial data from localStorage if available
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const savedUser = localStorage.getItem(STORAGE_KEYS.USER);
      if (savedUser) {
        setCurrentUser(JSON.parse(savedUser));
      } else {
        // Default to first user (Admin) for instant preview
        setCurrentUser(initialUsers[0]);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(initialUsers[0]));
      }

      const savedUsers = localStorage.getItem(STORAGE_KEYS.USERS);
      if (savedUsers) setUsers(JSON.parse(savedUsers));

      const savedSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (savedSettings) setTeamSettings(JSON.parse(savedSettings));

      const savedProps = localStorage.getItem(STORAGE_KEYS.PROPERTIES);
      if (savedProps) setProperties(JSON.parse(savedProps));

      const savedClients = localStorage.getItem(STORAGE_KEYS.CLIENTS);
      if (savedClients) setClients(JSON.parse(savedClients));

      const savedDeals = localStorage.getItem(STORAGE_KEYS.DEALS);
      if (savedDeals) setDeals(JSON.parse(savedDeals));

      const savedExpenses = localStorage.getItem(STORAGE_KEYS.EXPENSES);
      if (savedExpenses) setExpenses(JSON.parse(savedExpenses));

      const savedLogs = localStorage.getItem(STORAGE_KEYS.LOGS);
      if (savedLogs) setActivityLogs(JSON.parse(savedLogs));
    } catch (err) {
      console.warn("Could not load from localStorage:", err);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Sync state changes to localStorage
  useEffect(() => {
    if (!isLoaded || typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(teamSettings));
      localStorage.setItem(STORAGE_KEYS.PROPERTIES, JSON.stringify(properties));
      localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
      localStorage.setItem(STORAGE_KEYS.DEALS, JSON.stringify(deals));
      localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(activityLogs));
      if (currentUser) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(STORAGE_KEYS.USER);
      }
    } catch (err) {
      console.warn("Could not persist to localStorage:", err);
    }
  }, [isLoaded, users, teamSettings, properties, clients, deals, expenses, activityLogs, currentUser]);

  // Connect to Supabase real-time channel if configured
  useEffect(() => {
    if (!isConfigured) return;

    const supabase = createClient();
    if (!supabase) return;

    const channel = supabase
      .channel("npp-realtime")
      .on("postgres_changes", { event: "*", schema: "public" }, (payload) => {
        console.log("Realtime change received:", payload);
        // In full supabase mode, we would re-fetch changed tables here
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

      // If Supabase is configured, push to public.activity_logs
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

  // AUTH: Login
  const login = async (email: string, password?: string): Promise<{ success: boolean; error?: string }> => {
    const trimmedEmail = email.trim().toLowerCase();

    // Supabase auth attempt if configured
    if (isConfigured && password) {
      try {
        const supabase = createClient();
        if (supabase) {
          const { data, error } = await supabase.auth.signInWithPassword({
            email: trimmedEmail,
            password,
          });
          if (error) {
            return { success: false, error: error.message };
          }
          if (data.user) {
            const userProfile = users.find((u) => u.email.toLowerCase() === trimmedEmail) || {
              id: data.user.id,
              email: data.user.email || trimmedEmail,
              name: data.user.user_metadata?.full_name || trimmedEmail.split("@")[0],
              role: "member" as const,
              created_at: data.user.created_at,
            };
            setCurrentUser(userProfile);
            return { success: true };
          }
        }
      } catch (err: any) {
        console.error("Supabase login error:", err);
      }
    }

    // Local / Demo Login fallback
    const matched = users.find((u) => u.email.toLowerCase() === trimmedEmail);
    if (matched) {
      setCurrentUser(matched);
      return { success: true };
    }

    return {
      success: false,
      error: "User not found with this email. Please check your credentials or sign up with the Team Access Code.",
    };
  };

  // AUTH: Signup with Team Access Code & 5 Accounts Limit
  const signup = async (
    name: string,
    email: string,
    password: string,
    teamCode: string
  ): Promise<{ success: boolean; error?: string }> => {
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedCode = teamCode.trim();

    // 1. Verify Team Access Code
    if (trimmedCode !== teamSettings.team_access_code) {
      return {
        success: false,
        error: "Invalid Team Access Code. Please obtain the active code from your Admin.",
      };
    }

    // 2. Verify 5 User Limit
    if (users.length >= teamSettings.max_users) {
      return {
        success: false,
        error: `Maximum team limit of ${teamSettings.max_users} members reached. Admin must remove an existing member first.`,
      };
    }

    // 3. Check for existing email
    if (users.some((u) => u.email.toLowerCase() === trimmedEmail)) {
      return {
        success: false,
        error: "An account with this email address already exists. Please log in instead.",
      };
    }

    // Role: First account is Admin, rest are Members
    const role = users.length === 0 ? "admin" : "member";
    const newUserId = `user-${Date.now()}`;

    // If Supabase configured, create in Supabase Auth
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
            // Also insert profile in public.profiles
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
      } catch (err: any) {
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

  // AUTH: Logout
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

  // AUTH: Change own password
  const changePassword = async (newPassword: string): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser) return { success: false, error: "Not logged in" };
    if (!newPassword || newPassword.length < 6) {
      return { success: false, error: "Password must be at least 6 characters long." };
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

  // AUTH: Reset password by email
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

    return {
      success: true,
    };
  };

  // ADMIN: Remove user (cannot remove self, Admin only)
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

  // ADMIN: Update Team Access Code
  const updateTeamCode = async (newCode: string): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser || currentUser.role !== "admin") {
      return { success: false, error: "Only the Admin can update the Team Access Code." };
    }
    const cleanCode = newCode.trim();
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

  // PROPERTY ACTIONS
  const addProperty = async (
    propertyData: Omit<Property, "id" | "created_at" | "updated_at" | "created_by" | "updated_by">
  ): Promise<Property> => {
    const now = new Date().toISOString();
    const newProperty: Property = {
      ...propertyData,
      id: `prop-${Date.now()}`,
      created_by: currentUser?.id || "user-1",
      created_by_name: currentUser?.name || "Team Member",
      updated_by: currentUser?.id || "user-1",
      updated_by_name: currentUser?.name || "Team Member",
      created_at: now,
      updated_at: now,
    };

    setProperties((prev) => [newProperty, ...prev]);

    logActivity("create", "property", newProperty.id, newProperty.title, [
      `Created property: ${newProperty.title}`,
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

  // CLIENT ACTIONS
  const addClient = async (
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

  const updateClient = async (id: string, clientData: Partial<Client>): Promise<Client> => {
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

  const deleteClient = async (id: string): Promise<void> => {
    const existing = clients.find((c) => c.id === id);
    if (!existing) return;

    setClients((prev) => prev.filter((c) => c.id !== id));

    logActivity("delete", "client", existing.id, existing.name, [
      `Deleted client: ${existing.name} (${existing.type})`,
    ]);
  };

  // DEAL ACTIONS WITH CORE BUSINESS RULES:
  // RULE 1: Property is "Sold" and commission is "Earned" ONLY when the deal reaches Closed.
  // RULE 2: If a deal is Cancelled, property returns to Available and commission is removed from expected totals.
  // RULE 3: Before Closed, property is In Progress (or Available if Inquiry) and commission is Expected.
  const handleDealPropertySync = (
    dealPropertyId: string,
    newStage: DealStage,
    oldStage?: DealStage
  ) => {
    if (newStage === "Closed") {
      // Mark property as Sold
      setProperties((prev) =>
        prev.map((p) =>
          p.id === dealPropertyId
            ? { ...p, status: "Sold", updated_at: new Date().toISOString() }
            : p
        )
      );
    } else if (newStage === "Cancelled") {
      // Property returns to Available!
      setProperties((prev) =>
        prev.map((p) =>
          p.id === dealPropertyId
            ? { ...p, status: "Available", updated_at: new Date().toISOString() }
            : p
        )
      );
    } else if (newStage !== "Inquiry") {
      // Any intermediate deal stage keeps property In Progress
      setProperties((prev) =>
        prev.map((p) =>
          p.id === dealPropertyId
            ? { ...p, status: "In Progress", updated_at: new Date().toISOString() }
            : p
        )
      );
    }
  };

  const addDeal = async (
    dealData: Omit<Deal, "id" | "created_at" | "updated_at" | "created_by" | "updated_by">
  ): Promise<Deal> => {
    const now = new Date().toISOString();
    const prop = properties.find((p) => p.id === dealData.property_id);
    const buyer = clients.find((c) => c.id === dealData.buyer_id);
    const closingUser = users.find((u) => u.id === dealData.closing_member_id);

    const newDeal: Deal = {
      ...dealData,
      property_title: prop?.title || "Property",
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

    // Sync property status based on stage
    handleDealPropertySync(newDeal.property_id, newDeal.stage);

    logActivity("create", "deal", newDeal.id, `${newDeal.property_title} - ${newDeal.buyer_name}`, [
      `Created deal in stage: ${newDeal.stage}`,
      `Agreed Price: NPR ${newDeal.agreed_price.toLocaleString()}`,
      `Commission: ${newDeal.commission_percent}% (NPR ${newDeal.commission_amount.toLocaleString()})`,
    ]);

    return newDeal;
  };

  const updateDeal = async (id: string, dealData: Partial<Deal>): Promise<Deal> => {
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
      handleDealPropertySync(updatedDeal.property_id, updatedDeal.stage, existing.stage);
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
    return updateDeal(id, { stage: newStage });
  };

  const deleteDeal = async (id: string): Promise<void> => {
    const existing = deals.find((d) => d.id === id);
    if (!existing) return;

    // Return property to Available if it was in this deal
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

  // EXPENSE ACTIONS
  const addExpense = async (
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

  const deleteExpense = async (id: string): Promise<void> => {
    const existing = expenses.find((e) => e.id === id);
    if (!existing) return;

    setExpenses((prev) => prev.filter((e) => e.id !== id));

    logActivity("delete", "expense", existing.id, `${existing.category} - ${existing.note}`, [
      `Deleted expense of NPR ${existing.amount.toLocaleString()} (${existing.category})`,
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
        login,
        signup,
        logout,
        changePassword,
        resetPasswordByEmail,
        removeUser,
        updateTeamCode,
        addProperty,
        updateProperty,
        deleteProperty,
        addClient,
        updateClient,
        deleteClient,
        addDeal,
        updateDeal,
        changeDealStage,
        deleteDeal,
        addExpense,
        deleteExpense,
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
