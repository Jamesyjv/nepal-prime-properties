export type UserRole = 'admin' | 'member';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  password?: string;
  avatar_url?: string;
  created_at: string;
  updated_at?: string;
}

export type PropertyType = 'Land' | 'House' | 'Residential' | 'Apartment' | 'Commercial';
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

export type ListingPurpose = 'Sale' | 'Lease';

export interface Property {
  id: string;
  code?: string; // Unique property code like NPL001, NPL002
  title: string;
  type: PropertyType;
  purpose: ListingPurpose;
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
  owner_id?: string;
  owner_name?: string;
  owner_phone?: string;
  owner_alternate_phone?: string;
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
  secondary_phone?: string;
  whatsapp_number?: string;
  alternate_contact_name?: string;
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
  document_photos?: string[];
  notes?: string;
  created_by: string;
  created_by_name?: string;
  updated_by: string;
  updated_by_name?: string;
  created_at: string;
  updated_at: string;
}

export type FinanceAccount = 'company' | 'personal';
export type TransactionType = 'income' | 'expense';

export type ExpenseCategory =
  | 'ads'
  | 'photography'
  | 'fuel'
  | 'brokerage payout'
  | 'office rent'
  | 'staff & payouts'
  | 'legal & documentation'
  | 'software & tech'
  | 'personal living'
  | 'personal food'
  | 'personal vehicle'
  | 'personal family'
  | 'personal health'
  | 'personal investment'
  | 'deal commission'
  | 'consultancy'
  | 'valuation & docs'
  | 'listing fee'
  | 'marketing retainer'
  | 'founder salary'
  | 'investment return'
  | 'other';

export interface Expense {
  id: string;
  category: ExpenseCategory | string;
  amount: number;
  date: string;
  note: string;
  type?: TransactionType; // 'income' | 'expense' (defaults to 'expense')
  account?: FinanceAccount; // 'company' | 'personal' (defaults to 'company')
  payment_method?: 'Bank Transfer' | 'eSewa' | 'Khalti' | 'Cash' | 'Cheque' | 'Other';
  deal_id?: string;
  deal_title?: string;
  is_automated?: boolean;
  created_by: string;
  created_by_name?: string;
  updated_by: string;
  updated_by_name?: string;
  created_at: string;
  updated_at: string;
}

export type ActivityAction = 'create' | 'edit' | 'delete' | 'status_change';
export type RecordType = 'property' | 'client' | 'deal' | 'expense' | 'user' | 'settings' | 'schedule';

export type ScheduleCategory =
  | 'Site Visit'
  | 'Client Meeting'
  | 'Malpot Pass'
  | 'Listing Shoot'
  | 'Token & Agreement'
  | 'Weekly Goal';

export type DayOfWeek =
  | 'Sunday'
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday';

export interface WeeklyScheduleItem {
  id: string;
  title: string;
  day: DayOfWeek;
  date?: string; // YYYY-MM-DD
  time?: string; // e.g. "11:00 AM"
  category: ScheduleCategory;
  assigned_to?: string;
  assigned_to_name?: string;
  property_id?: string;
  property_code?: string;
  property_title?: string;
  client_id?: string;
  client_name?: string;
  location?: string;
  notes?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  week_cycle_id: string; // The Saturday cycle key starting on Saturday 00:00:00
  created_by: string;
  created_by_name?: string;
  created_at: string;
  updated_at: string;
}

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
