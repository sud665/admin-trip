export type UserRole = "admin" | "guide";
export type UserLanguage = "ko" | "en";
export type PackageType = "save" | "standard" | "premium" | "incentive";
export type CurrencyCode = "KRW" | "THB" | "VND" | "LAK";
export type QuoteStatus = "draft" | "pending" | "approved" | "rejected";
export type AssignmentStatus = "assigned" | "in_progress" | "completed";
export type SettlementStatus = "pending" | "review" | "approved";

export interface User {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  language: UserLanguage;
  created_at: string;
}

export interface Package {
  id: string;
  name: string;
  type: PackageType;
  region: string;
  duration_days: number;
  base_cost: Record<string, number>;
  margin_rate: number;
  description: string | null;
  created_at: string;
}

export interface Quote {
  id: string;
  package_id: string | null;
  created_by: string | null;
  client_name: string;
  client_company: string | null;
  pax: number;
  travel_date: string;
  total_cost: number;
  total_price: number;
  margin_amount: number;
  currency: CurrencyCode;
  status: QuoteStatus;
  approved_by: string | null;
  pdf_url: string | null;
  created_at: string;
  // joined
  package?: Package;
  creator?: User;
}

export interface QuoteItem {
  id: string;
  quote_id: string;
  item_type: string;
  item_name: string;
  unit_cost: number;
  quantity: number;
  currency: CurrencyCode;
  subtotal: number;
  notes: string | null;
}

export interface Guide {
  id: string;
  user_id: string;
  region: string;
  languages: string[];
  specialties: string[];
  rating: number;
  total_tours: number;
  shopping_performance: number;
  complaint_count: number;
  // joined
  user?: User;
}

export interface Assignment {
  id: string;
  quote_id: string;
  guide_id: string;
  status: AssignmentStatus;
  start_date: string;
  end_date: string;
  notes: string | null;
  created_at: string;
  // joined
  quote?: Quote;
  guide?: Guide;
}

export interface Settlement {
  id: string;
  assignment_id: string;
  guide_id: string;
  status: SettlementStatus;
  total_revenue: number;
  total_expense: number;
  company_commission: number;
  guide_commission: number;
  profit: number;
  profit_rate: number;
  created_at: string;
  // joined
  assignment?: Assignment;
  guide?: Guide;
}

export interface SettlementItem {
  id: string;
  settlement_id: string;
  category: string;
  description: string;
  amount: number;
  currency: CurrencyCode;
  is_auto_approved: boolean;
  approval_status: string;
  receipt_url: string | null;
}

export interface ExchangeRate {
  id: string;
  base_currency: CurrencyCode;
  target_currency: CurrencyCode;
  rate: number;
  effective_date: string;
  created_at: string;
}
