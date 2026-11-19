export type UserRole = 'admin' | 'member';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  created_at: string;
  updated_at?: string;
}

export type PropertyType = 'Land' | 'House' | 'Apartment' | 'Commercial';
export type PropertyStatus = 'Available' | 'In Progress' | 'Sold';
export type LalpurjaStatus = 'Available' | 'In Bank' | 'With Owner' | 'Under Transfer' | 'Other';
export type FacingDirection =
  | 'East'
  | 'West'
  | 'North'
  | 'South'
  | 'North-East'
  | 'North-West'
  | 'South-East'
  | 'South-West';

export interface Property {
  id: string;
  title: string;
  type: PropertyType;
  municipality: string;
  ward: string;
  kitta_number: string;
  area_unit: 'rapd' | 'sqft';
  area_ropani?: number;
  area_aana?: number;
  area_paisa?: number;
  area_daam?: number;
  area_sqft?: number;
  road_width: string;
  facing: FacingDirection;
  asking_price: number;
  owner_id: string;
  owner_name?: string;
  lalpurja_status: LalpurjaStatus;
  notes?: string;
  status: PropertyStatus;
  google_maps_link?: string;
  photos: string[];
  photo_links?: string;
  video_link?: string;
  created_by: string;
  created_by_name?: string;
  updated_by: string;
  updated_by_name?: string;
  created_at: string;
  updated_at: string;
}

export type ClientType = 'Owner' | 'Buyer';
export type LeadSource = 'Facebook' | 'Referral' | 'Walk-in' | 'Broker' | 'Other';

export interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  type: ClientType;
  budget?: number; // for buyers
  lead_source: LeadSource;
  assigned_to: string;
  assigned_to_name?: string;
  next_follow_up?: string; // YYYY-MM-DD
  notes?: string;
  created_by: string;
  created_by_name?: string;
  updated_by: string;
  updated_by_name?: string;
  created_at: string;
  updated_at: string;
}

export type DealStage =
  | 'Inquiry'
  | 'Site Visit'
  | 'Negotiation'
  | 'Token Received'
  | 'Agreement Signed'
  | 'Lalpurja Transfer'
  | 'Closed'
  | 'Cancelled';

export interface CommissionSplit {
  member_id: string;
  member_name: string;
  percentage: number;
  amount: number;
}

export interface DealChecklist {
  lalpurja_copy: boolean;
  citizenship_copy: boolean;
  tax_clearance: boolean;
  trace_map: boolean;
  agreement: boolean;
}

export interface Deal {
  id: string;
  property_id: string;
  property_title?: string;
  buyer_id: string;
  buyer_name?: string;
  stage: DealStage;
  agreed_price: number;
  token_amount: number;
  commission_percent: number;
  commission_amount: number;
  commission_splits: CommissionSplit[];
  closing_member_id: string;
  closing_member_name?: string;
  checklist: DealChecklist;
  notes?: string;
  created_by: string;
  created_by_name?: string;
  updated_by: string;
  updated_by_name?: string;
  created_at: string;
  updated_at: string;
}

export type ExpenseCategory =
  | 'ads'
  | 'photography'
  | 'fuel'
  | 'brokerage payout'
  | 'other';

export interface Expense {
  id: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  note: string;
  created_by: string;
  created_by_name?: string;
  updated_by: string;
  updated_by_name?: string;
  created_at: string;
  updated_at: string;
}

export type ActivityAction = 'create' | 'edit' | 'delete' | 'status_change';
export type RecordType = 'property' | 'client' | 'deal' | 'expense' | 'user' | 'settings';

export interface ActivityLog {
  id: string;
  user_id: string;
  user_name: string;
  action: ActivityAction;
  record_type: RecordType;
  record_id: string;
  record_name: string;
  changes: string[]; // e.g. ["Asking price: NPR 50,00,000 → NPR 48,00,000"]
  created_at: string;
}

export interface TeamSettings {
  team_access_code: string;
  max_users: number;
  updated_at?: string;
  updated_by?: string;
}
