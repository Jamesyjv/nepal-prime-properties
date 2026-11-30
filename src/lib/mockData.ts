import {
  UserProfile,
  Property,
  Client,
  Deal,
  Expense,
  ActivityLog,
  TeamSettings,
  WeeklyScheduleItem,
} from "@/types";

export const initialTeamSettings: TeamSettings = {
  team_access_code: "PRIME2026",
  max_users: 10,
  updated_at: new Date().toISOString(),
  updated_by: "system",
};

// Clean initial data - Administrator account
export const initialUsers: UserProfile[] = [
  {
    id: "user-admin",
    email: "admin@nepalprime.com",
    name: "Admin",
    role: "admin",
    created_at: "2026-01-01T00:00:00.000Z",
  },
];
export const initialClients: Client[] = [];
export const initialProperties: Property[] = [];
export const initialDeals: Deal[] = [];
export const initialExpenses: Expense[] = [];
export const initialActivityLogs: ActivityLog[] = [];
export const initialWeeklySchedules: WeeklyScheduleItem[] = [];
