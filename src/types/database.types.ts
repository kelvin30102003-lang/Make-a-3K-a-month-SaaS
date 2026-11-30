export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Table<Row, Insert, Update = Partial<Row>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

type InsertRow<Row, Required extends keyof Row> = Pick<Row, Required> &
  Partial<Omit<Row, Required>>;

type NullableTimestamp = string | null;

type Profile = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  role: string;
  created_at: NullableTimestamp;
  updated_at: NullableTimestamp;
};

type WebsiteProduct = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category: string | null;
  product_type: string;
  thumbnail_url: string | null;
  preview_url: string | null;
  demo_url: string | null;
  price: number;
  currency: string;
  features: Json | null;
  seller_id: string | null;
  ownership_type: string;
  approval_status: string;
  rejection_reason: string | null;
  approved_by: string | null;
  approved_at: NullableTimestamp;
  version: string | null;
  download_instructions: string | null;
  is_featured: boolean | null;
  is_active: boolean | null;
  created_at: NullableTimestamp;
  updated_at: NullableTimestamp;
};

type Order = {
  id: string;
  order_number: string;
  user_id: string;
  status: string;
  subtotal: number;
  discount: number;
  total: number;
  currency: string;
  customer_note: string | null;
  created_at: NullableTimestamp;
  updated_at: NullableTimestamp;
};

type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  seller_id: string | null;
  platform_fee_rate: number;
  platform_fee: number;
  seller_earning: number;
  created_at: NullableTimestamp;
};

type CompanyContent = {
  key: "team" | "roadmap" | "careers";
  data: Json;
  updated_at: string;
};

type Payment = {
  id: string;
  order_id: string;
  user_id: string;
  payment_method: string;
  amount: number;
  currency: string;
  transaction_reference: string | null;
  proof_url: string | null;
  status: string;
  reviewed_by: string | null;
  reviewed_at: NullableTimestamp;
  admin_note: string | null;
  created_at: NullableTimestamp;
  updated_at: NullableTimestamp;
};

type Project = {
  id: string;
  user_id: string;
  order_id: string | null;
  title: string;
  project_type: string | null;
  description: string | null;
  status: string;
  start_date: string | null;
  estimated_completion: string | null;
  completed_at: NullableTimestamp;
  created_at: NullableTimestamp;
  updated_at: NullableTimestamp;
};

type ProjectUpdate = {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  status: string | null;
  created_by: string | null;
  created_at: NullableTimestamp;
};

type ClientWebsite = {
  id: string;
  user_id: string;
  project_id: string | null;
  product_id: string | null;
  website_name: string;
  subdomain: string | null;
  custom_domain: string | null;
  deployment_url: string | null;
  hosting_provider: string | null;
  status: string;
  ssl_enabled: boolean | null;
  deployed_at: NullableTimestamp;
  expires_at: NullableTimestamp;
  created_at: NullableTimestamp;
  updated_at: NullableTimestamp;
};

type MaintenancePlan = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  currency: string | null;
  billing_interval: string | null;
  features: Json | null;
  is_active: boolean | null;
  created_at: NullableTimestamp;
};

type Subscription = {
  id: string;
  user_id: string;
  website_id: string | null;
  plan_id: string | null;
  status: string | null;
  start_date: string | null;
  end_date: string | null;
  next_billing_date: string | null;
  created_at: NullableTimestamp;
  updated_at: NullableTimestamp;
};

type Invoice = {
  id: string;
  invoice_number: string;
  user_id: string;
  order_id: string | null;
  amount: number;
  currency: string | null;
  status: string | null;
  due_date: string | null;
  paid_at: NullableTimestamp;
  created_at: NullableTimestamp;
};

type SupportTicket = {
  id: string;
  user_id: string;
  subject: string;
  category: string | null;
  priority: string | null;
  status: string | null;
  created_at: NullableTimestamp;
  updated_at: NullableTimestamp;
};

type TicketMessage = {
  id: string;
  ticket_id: string;
  sender_id: string;
  message: string;
  attachment_url: string | null;
  sender_role: string;
  created_at: NullableTimestamp;
};

type Notification = {
  id: string;
  user_id: string;
  title: string;
  message: string | null;
  type: string | null;
  link: string | null;
  is_read: boolean | null;
  created_at: NullableTimestamp;
};

type DeveloperProfile = {
  id: string;
  user_id: string;
  display_name: string;
  bio: string | null;
  avatar_url: string | null;
  portfolio_url: string | null;
  website_url: string | null;
  skills: string[];
  application_status: string;
  reviewed_by: string | null;
  reviewed_at: NullableTimestamp;
  rejection_reason: string | null;
  created_at: NullableTimestamp;
  updated_at: NullableTimestamp;
};

type SellerPayout = {
  id: string;
  seller_id: string;
  amount: number;
  currency: string;
  payout_method: string;
  payout_account_name: string | null;
  payout_account_reference: string | null;
  status: string;
  requested_at: NullableTimestamp;
  reviewed_by: string | null;
  reviewed_at: NullableTimestamp;
  paid_at: NullableTimestamp;
  admin_note: string | null;
};

type SellerTransaction = {
  id: string;
  seller_id: string;
  order_id: string | null;
  order_item_id: string | null;
  payout_id: string | null;
  transaction_type: string;
  amount: number;
  currency: string;
  description: string | null;
  created_at: NullableTimestamp;
};

type MarketplaceSettings = {
  id: number;
  platform_fee_rate: number;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<Profile, InsertRow<Profile, "id">>;
      user_roles: Table<{ id: string; user_id: string; role: string; created_at: string }, InsertRow<{ id: string; user_id: string; role: string; created_at: string }, "user_id" | "role">>;
      website_products: Table<WebsiteProduct, InsertRow<WebsiteProduct, "name" | "slug">>;
      orders: Table<Order, InsertRow<Order, "user_id">>;
      order_items: Table<OrderItem, InsertRow<OrderItem, "order_id" | "product_name" | "unit_price" | "total_price">>;
      company_content: Table<CompanyContent, InsertRow<CompanyContent, "key">>;
      payments: Table<Payment, InsertRow<Payment, "order_id" | "user_id" | "payment_method" | "amount">>;
      projects: Table<Project, InsertRow<Project, "user_id" | "title">>;
      project_updates: Table<ProjectUpdate, InsertRow<ProjectUpdate, "project_id" | "title">>;
      client_websites: Table<ClientWebsite, InsertRow<ClientWebsite, "user_id" | "website_name">>;
      maintenance_plans: Table<MaintenancePlan, InsertRow<MaintenancePlan, "name" | "price">>;
      subscriptions: Table<Subscription, InsertRow<Subscription, "user_id">>;
      invoices: Table<Invoice, InsertRow<Invoice, "invoice_number" | "user_id" | "amount">>;
      support_tickets: Table<SupportTicket, InsertRow<SupportTicket, "user_id" | "subject">>;
      ticket_messages: Table<TicketMessage, InsertRow<TicketMessage, "ticket_id" | "sender_id" | "message" | "sender_role">>;
      notifications: Table<Notification, InsertRow<Notification, "user_id" | "title">>;
      developer_profiles: Table<DeveloperProfile, InsertRow<DeveloperProfile, "user_id" | "display_name">>;
      seller_payouts: Table<SellerPayout, InsertRow<SellerPayout, "seller_id" | "amount" | "payout_method">>;
      seller_transactions: Table<SellerTransaction, InsertRow<SellerTransaction, "seller_id" | "transaction_type" | "amount">>;
      product_files: Table<{ id: string; product_id: string; storage_path: string; file_name: string; file_size_bytes: number | null; mime_type: string | null; version: string | null; is_primary: boolean; created_at: string }, InsertRow<{ id: string; product_id: string; storage_path: string; file_name: string; file_size_bytes: number | null; mime_type: string | null; version: string | null; is_primary: boolean; created_at: string }, "product_id" | "storage_path" | "file_name">>;
      product_reviews: Table<{ id: string; product_id: string; user_id: string; order_id: string | null; rating: number; review: string | null; is_visible: boolean; created_at: string }, InsertRow<{ id: string; product_id: string; user_id: string; order_id: string | null; rating: number; review: string | null; is_visible: boolean; created_at: string }, "product_id" | "user_id" | "rating">>;
      marketplace_settings: Table<MarketplaceSettings, InsertRow<MarketplaceSettings, "id">>;
      todos: Table<{ id: number; name: string }, { id?: number; name: string }>;
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
