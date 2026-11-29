"use client";

import { useMemo, useState, type FormEvent } from "react";

import type { Database } from "@/types/database.types";
import { EmptyState, StatusLabel, formatDate, safeExternalHref } from "@/components/dashboard/dashboard-ui";
import FeedbackToast from "@/components/dashboard/feedback-toast";
import { createClient } from "@/utils/supabase/client";

type Ticket = Database["public"]["Tables"]["support_tickets"]["Row"];
type TicketMessage = Database["public"]["Tables"]["ticket_messages"]["Row"];

export default function SupportCenter({
  tickets: initialTickets,
  messages: initialMessages,
  userId,
  initialSubject,
}: {
  tickets: Ticket[];
  messages: TicketMessage[];
  userId: string;
  initialSubject: string;
}) {
  const [tickets, setTickets] = useState(initialTickets);
  const [messages, setMessages] = useState(initialMessages);
  const [selectedId, setSelectedId] = useState(initialTickets[0]?.id ?? "");
  const [composeOpen, setComposeOpen] = useState(initialTickets.length === 0 || Boolean(initialSubject));
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [reply, setReply] = useState("");

  const selectedTicket = tickets.find((ticket) => ticket.id === selectedId) ?? null;
  const selectedMessages = useMemo(() => messages.filter((message) => message.ticket_id === selectedId), [messages, selectedId]);
  const canReply = selectedTicket?.status === "open" || selectedTicket?.status === "in_progress";

  async function createTicket(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const subject = String(form.get("subject") ?? "").trim();
    const category = String(form.get("category") ?? "general");
    const message = String(form.get("message") ?? "").trim();
    setError("");
    setNotice("");
    if (subject.length < 4 || subject.length > 140 || message.length < 5 || message.length > 5000) {
      setError("Add a subject (4–140 characters) and a message (5–5,000 characters).");
      return;
    }

    setPending(true);
    const supabase = createClient();
    const { data: ticket, error: ticketError } = await supabase.from("support_tickets")
      .insert({ user_id: userId, subject, category })
      .select("id,user_id,subject,category,priority,status,created_at,updated_at")
      .single();

    if (ticketError || !ticket) {
      setError("Your ticket couldn’t be created. Please try again.");
      setPending(false);
      return;
    }

    const { data: firstMessage, error: messageError } = await supabase.from("ticket_messages")
      .insert({ ticket_id: ticket.id, sender_id: userId, sender_role: "customer", message })
      .select("id,ticket_id,sender_id,message,attachment_url,sender_role,created_at")
      .single();

    setTickets((current) => [ticket, ...current]);
    setSelectedId(ticket.id);
    setComposeOpen(false);
    if (firstMessage) setMessages((current) => [...current, firstMessage]);
    setNotice(messageError ? "Ticket opened. Your first message didn’t send; reply to the ticket to retry." : "Support ticket created.");
    setPending(false);
    formElement.reset();
  }

  async function sendReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !selectedTicket || !canReply) return;
    const message = reply.trim();
    if (message.length < 2 || message.length > 5000) {
      setError("Your reply must be between 2 and 5,000 characters.");
      return;
    }

    setPending(true);
    setError("");
    setNotice("");
    const supabase = createClient();
    const { data, error: sendError } = await supabase.from("ticket_messages")
      .insert({ ticket_id: selectedTicket.id, sender_id: userId, sender_role: "customer", message })
      .select("id,ticket_id,sender_id,message,attachment_url,sender_role,created_at")
      .single();

    if (sendError || !data) {
      setError("Your reply couldn’t be sent. This ticket may be closed; refresh and try again.");
    } else {
      setMessages((current) => [...current, data]);
      setReply("");
      setNotice("Reply sent.");
    }
    setPending(false);
  }

  return (
    <>
    <FeedbackToast message={error || notice} tone={error ? "error" : "success"} onDismiss={() => { setError(""); setNotice(""); }} />
    <div className="dashboard-support-layout">
      <aside className="dashboard-support-list">
        <div className="dashboard-support-list-head"><h3>Your tickets</h3><button className="dashboard-button dashboard-button-secondary" type="button" onClick={() => { setComposeOpen((value) => !value); setError(""); }}>New ticket</button></div>
        {tickets.length === 0 ? <p className="dashboard-support-none">No support conversations yet.</p> : tickets.map((ticket) => (
          <button type="button" className={`dashboard-ticket-link ${ticket.id === selectedId && !composeOpen ? "is-selected" : ""}`} key={ticket.id} onClick={() => { setSelectedId(ticket.id); setComposeOpen(false); setError(""); }}>
            <span className="dashboard-ticket-link-head"><strong>{ticket.subject}</strong><StatusLabel status={ticket.status} /></span>
            <span className="dashboard-ticket-link-meta">{ticket.category || "General"} · {formatDate(ticket.updated_at)}</span>
          </button>
        ))}
      </aside>

      <section className="dashboard-support-conversation" aria-label={composeOpen ? "Create support ticket" : "Ticket conversation"}>
        {composeOpen ? (
          <form className="dashboard-form" onSubmit={createTicket}>
            <h3>New support request</h3>
            <label htmlFor="ticket-subject">Subject</label>
            <input className="dashboard-search" id="ticket-subject" name="subject" maxLength={140} minLength={4} defaultValue={initialSubject.slice(0, 140)} required />
            <label htmlFor="ticket-category">Category</label>
            <select className="dashboard-select" id="ticket-category" name="category" defaultValue="general"><option value="general">General</option><option value="website">Website</option><option value="billing">Billing</option><option value="maintenance">Maintenance</option><option value="account">Account</option></select>
            <label htmlFor="ticket-message">Message</label>
            <textarea className="dashboard-textarea" id="ticket-message" name="message" minLength={5} maxLength={5000} required />
            <button className="dashboard-button dashboard-button-primary" type="submit" disabled={pending}>{pending ? "Sending…" : "Create ticket"}</button>
          </form>
        ) : selectedTicket ? (
          <>
            <div className="dashboard-conversation-head"><div><p>{selectedTicket.category || "General"} · {selectedTicket.priority || "Normal"} priority</p><h3>{selectedTicket.subject}</h3></div><StatusLabel status={selectedTicket.status} /></div>
            <div className="dashboard-message-list">
              {selectedMessages.length === 0 ? <EmptyState title="No messages yet" description="Send a reply to add the first message to this ticket." /> : selectedMessages.map((message) => (
                <article className={`dashboard-message ${message.sender_role === "customer" ? "is-customer" : "is-support"}`} key={message.id}>
                  <div className="dashboard-message-meta"><strong>{message.sender_role === "customer" ? "You" : "Supacraft support"}</strong><time dateTime={message.created_at ?? undefined}>{formatDate(message.created_at)}</time></div>
                  <p>{message.message}</p>
                  {safeExternalHref(message.attachment_url) && <a href={safeExternalHref(message.attachment_url) ?? undefined} target="_blank" rel="noreferrer">View attachment</a>}
                </article>
              ))}
            </div>
            {canReply ? (
              <form className="dashboard-reply-form" onSubmit={sendReply}>
                <label htmlFor="ticket-reply">Reply to this ticket</label>
                <textarea className="dashboard-textarea" id="ticket-reply" value={reply} onChange={(event) => setReply(event.target.value)} maxLength={5000} required />
                <button className="dashboard-button dashboard-button-primary" type="submit" disabled={pending || reply.trim().length < 2}>{pending ? "Sending…" : "Send reply"}</button>
              </form>
            ) : <p className="dashboard-inline-note">This ticket is closed. Create a new ticket if you need more help.</p>}
          </>
        ) : (
          <EmptyState title="Choose a ticket" description="Select a conversation to see its messages, or create a new support ticket." action="New ticket" />
        )}
      </section>
    </div>
    </>
  );
}
