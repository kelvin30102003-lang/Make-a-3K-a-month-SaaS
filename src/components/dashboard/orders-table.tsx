"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import type { Database } from "@/types/database.types";
import { EmptyState, StatusLabel, formatDate, formatMoney } from "@/components/dashboard/dashboard-ui";

type Order = Database["public"]["Tables"]["orders"]["Row"];
type OrderItem = Database["public"]["Tables"]["order_items"]["Row"];

export default function OrdersTable({ orders, items }: { orders: Order[]; items: OrderItem[] }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const itemsByOrder = useMemo(() => {
    const map = new Map<string, OrderItem[]>();
    items.forEach((item) => map.set(item.order_id, [...(map.get(item.order_id) ?? []), item]));
    return map;
  }, [items]);
  const filtered = orders.filter((order) =>
    (status === "all" || order.status === status) &&
    `${order.order_number} ${order.status}`.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <>
      <div className="dashboard-toolbar">
        <input className="dashboard-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search order number" aria-label="Search orders" />
        <div className="dashboard-toolbar-filters">
          <label className="dashboard-sr-only" htmlFor="order-status">Filter orders by status</label>
          <select className="dashboard-select" id="order-status" value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="all">All statuses</option>
            {[...new Set(orders.map((order) => order.status))].sort().map((value) => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={orders.length ? "No matching orders" : "No orders yet"} description={orders.length ? "Try a different search or status filter." : "Your account’s orders will appear here."} href={!orders.length ? "/websites" : undefined} action={!orders.length ? "Browse templates" : undefined} />
      ) : (
        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead><tr><th>Order</th><th>Order date</th><th>Amount</th><th>Status</th><th>Details</th></tr></thead>
            <tbody>
              {filtered.map((order) => (
                <tr key={order.id}>
                  <td><span className="dashboard-table-primary">{order.order_number}</span></td>
                  <td>{formatDate(order.created_at)}</td>
                  <td>{formatMoney(order.total, order.currency)}</td>
                  <td><StatusLabel status={order.status} /></td>
                  <td>
                    <details className="dashboard-order-details">
                      <summary>View details</summary>
                      <div className="dashboard-order-details-popover">
                        <strong>Items</strong>
                        {(itemsByOrder.get(order.id) ?? []).length === 0 ? <p>No item details available.</p> :
                          (itemsByOrder.get(order.id) ?? []).map((item) => <div className="dashboard-order-item" key={item.id}><span>{item.product_name} × {item.quantity}</span><span>{formatMoney(item.total_price, order.currency)}</span></div>)}
                        {order.customer_note && <p className="dashboard-order-customer-note">{order.customer_note}</p>}
                        {order.status === "pending" || order.status === "awaiting_payment" ? <Link href={`/dashboard/payments?order=${encodeURIComponent(order.id)}`}>Payment information</Link> : null}
                      </div>
                    </details>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
