import { Suspense } from "react";
import DashboardLoading from "@/app/dashboard/loading";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import OrdersTable from "@/components/dashboard/orders-table";
import { DataError, PageIntro } from "@/components/dashboard/dashboard-ui";
import { createClient } from "@/utils/supabase/server";

export default function OrdersPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <OrdersPageContent />
    </Suspense>
  );
}

async function OrdersPageContent() {
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: orders, error } = await supabase
    .from("orders")
    .select("id,order_number,user_id,status,subtotal,discount,total,currency,customer_note,created_at,updated_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const orderIds = (orders ?? []).map((order) => order.id);
  const itemsResult = orderIds.length
    ? await supabase.from("order_items").select("id,order_id,product_id,product_name,quantity,unit_price,total_price,seller_id,platform_fee_rate,platform_fee,seller_earning,created_at").in("order_id", orderIds)
    : { data: [], error: null };

  return (
    <div className="dashboard-stack">
      <PageIntro title="Orders" description="Review products, totals, and the current status of your orders." />
      {error && <DataError />}
      {itemsResult.error && <DataError message="Order item details couldn't be loaded." />}
      {!error && <OrdersTable orders={orders ?? []} items={itemsResult.data ?? []} />}
    </div>
  );
}
