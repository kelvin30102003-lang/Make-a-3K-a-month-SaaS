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
  created_at: NullableTimestamp;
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

export type Database = {
  public: {
    Tables: {
      profiles: Table<Profile, InsertRow<Profile, "id">>;
      website_products: Table<WebsiteProduct, InsertRow<WebsiteProduct, "name" | "slug">>;
      orders: Table<Order, InsertRow<Order, "user_id">>;
      order_items: Table<OrderItem, InsertRow<OrderItem, "order_id" | "product_name" | "unit_price" | "total_price">>;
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
