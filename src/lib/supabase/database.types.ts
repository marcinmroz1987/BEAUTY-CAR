export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type BusinessType = "beauty" | "auto";
export type CompanyRole = "owner" | "admin" | "manager" | "employee" | "receptionist" | "accountant";
export type SubscriptionStatus = "trialing" | "active" | "past_due" | "canceled" | "expired";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; full_name: string | null; created_at: string; updated_at: string };
        Insert: { id: string; full_name?: string | null; created_at?: string; updated_at?: string };
        Update: { full_name?: string | null; updated_at?: string };
        Relationships: [];
      };
      companies: {
        Row: { id: string; name: string; business_type: BusinessType; created_by: string; created_at: string; updated_at: string };
        Insert: { id?: string; name: string; business_type: BusinessType; created_by?: string; created_at?: string; updated_at?: string };
        Update: { name?: string; business_type?: BusinessType; updated_at?: string };
        Relationships: [];
      };
      company_members: {
        Row: { company_id: string; user_id: string; role: CompanyRole; created_at: string };
        Insert: { company_id: string; user_id: string; role: CompanyRole; created_at?: string };
        Update: never;
        Relationships: [];
      };
      subscriptions: {
        Row: { company_id: string; plan_code: "standard"; status: SubscriptionStatus; trial_starts_at: string; trial_ends_at: string; current_period_starts_at: string | null; current_period_ends_at: string | null; created_at: string; updated_at: string };
        Insert: never;
        Update: never;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_company_member: { Args: { target_company_id: string }; Returns: boolean };
      has_company_role: { Args: { target_company_id: string; allowed_roles: CompanyRole[] }; Returns: boolean };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
