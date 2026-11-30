"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { loadCompanyContent, saveCompanyContent } from "@/app/admin/actions";
import { createClient } from "@/utils/supabase/client";

type Section = "team" | "careers" | "roadmap";
type Item = Record<string, unknown>;
type Content = Record<Section, Item[]>;
const emptyContent: Content = { team: [], careers: [], roadmap: [] };
const sectionLabels: Record<Section, string> = { team: "Team members", careers: "Career openings", roadmap: "Company roadmap" };
const fieldClass = "admin-company-field";
const inputClass = "admin-company-input";

function str(item: Item, field: string) { return typeof item[field] === "string" ? item[field] as string : ""; }
function visibleStatus(item: Item, section: Section) {
  if (section === "team") return str(item, "status") || "Active";
  if (section === "careers") return str(item, "status") || "Published";
  const roadmapStatus = str(item, "status");
  return roadmapStatus === "Current foundation stage" ? "In Progress" : roadmapStatus || (item.current ? "In Progress" : "Planned");
}
function dateLabel(value: unknown) {
  if (typeof value !== "string" || !value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(date);
}
function emptyItem(section: Section, index: number): Item {
  if (section === "team") return { name: "", role: "", department: "", bio: "", image: "", linkedin: "", status: "Active", display_order: index };
  if (section === "careers") return { title: "", department: "", type: "Full-time", location: "", description: "", apply_url: "", status: "Draft", updated_at: "" };
  return { number: String(index + 1).padStart(2, "0"), year: "", title: "", status: "Planned", current: false, side: index % 2 ? "right" : "left", milestones: [] };
}

export default function CompanyContentManager() {
  const [section, setSection] = useState<Section>("team");
  const [content, setContent] = useState<Content>(emptyContent);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);
  const [editing, setEditing] = useState<{ section: Section; index: number; item: Item } | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    let active = true;
    loadCompanyContent().then((result) => {
      if (!active) return;
      if (result.error) setLoadError(result.error);
      if (result.data) setContent({
        team: Array.isArray(result.data.team) ? result.data.team as Item[] : [],
        careers: Array.isArray(result.data.careers) ? result.data.careers as Item[] : [],
        roadmap: Array.isArray(result.data.roadmap) ? result.data.roadmap as Item[] : [],
      });
      setLoading(false);
    }).catch(() => {
      if (active) { setLoadError("Company content could not be loaded. Refresh and try again."); setLoading(false); }
    });
    return () => { active = false; };
  }, [retry]);

  const currentItems = useMemo(() => section === "team"
    ? content.team.map((item, index) => ({ item, index })).sort((a, b) => Number(a.item.display_order ?? a.index) - Number(b.item.display_order ?? b.index))
    : content[section].map((item, index) => ({ item, index })), [content, section]);

  async function persist(next: Content, savedSection: Section, successText: string) {
    setSaving(true); setSaveError(""); setMessage("");
    const formData = new FormData();
    formData.set("key", savedSection);
    formData.set("data", JSON.stringify(next[savedSection]));
    const result = await saveCompanyContent(formData);
    setSaving(false);
    if (result.error) { setSaveError(result.error); return false; }
    setContent(next); setEditing(null); setMessage(successText);
    return true;
  }

  async function saveItem(item: Item) {
    if (!editing) return;
    const sectionKey = editing.section;
    const normalized = sectionKey === "careers" ? { ...item, updated_at: new Date().toISOString() } : item;
    let items = [...content[sectionKey]];
    if (sectionKey === "team") {
      items = currentItems.map(({ item: existing, index }) => editing.index === index ? normalized : existing);
      if (editing.index < 0) items.push(normalized);
    } else if (editing.index < 0) items.push(normalized);
    else items[editing.index] = normalized;
    if (sectionKey === "roadmap" && normalized.current) {
      const selected = editing.index < 0 ? items.length - 1 : editing.index;
      items[selected] = { ...items[selected], status: "In Progress", current: true };
      for (let index = 0; index < items.length; index += 1) if (index !== selected) {
        const previousStatus = str(items[index], "status");
        items[index] = { ...items[index], current: false, status: ["In Progress", "Current foundation stage"].includes(previousStatus) ? "Planned" : previousStatus };
      }
    }
    if (sectionKey === "team") items.forEach((entry, index) => { entry.display_order = index; });
    const ok = await persist({ ...content, [sectionKey]: items }, sectionKey, `${sectionLabels[sectionKey].replace(/s$/, "")} saved.`);
    if (ok) { setSaveError(""); }
  }

  async function updateStatus(index: number, status: string) {
    const items = [...content.careers];
    items[index] = { ...items[index], status, updated_at: new Date().toISOString() };
    await persist({ ...content, careers: items }, "careers", `Job ${status.toLowerCase()}.`);
  }

  async function deleteItem(targetSection: Section, index: number) {
    const item = content[targetSection][index];
    const label = str(item, targetSection === "careers" || targetSection === "roadmap" ? "title" : "name");
    if (!window.confirm(`Delete ${label || "this item"}? This cannot be undone.`)) return;
    const items = content[targetSection].filter((_, itemIndex) => itemIndex !== index);
    if (targetSection === "team") items.forEach((entry, order) => { entry.display_order = order; });
    if (targetSection === "roadmap") {
      items.forEach((entry, order) => { entry.number = String(order + 1).padStart(2, "0"); });
      if (item.current && items.length) items[0] = { ...items[0], current: true, status: "In Progress" };
    }
    await persist({ ...content, [targetSection]: items }, targetSection, "Item deleted.");
  }

  async function move(targetSection: Section, index: number, direction: -1 | 1) {
    const items = targetSection === "team" ? currentItems.map(({ item }) => item) : [...content[targetSection]];
    const selectedIndex = targetSection === "team" ? currentItems.findIndex((entry) => entry.index === index) : index;
    const nextIndex = selectedIndex + direction;
    if (selectedIndex < 0 || nextIndex < 0 || nextIndex >= items.length) return;
    [items[selectedIndex], items[nextIndex]] = [items[nextIndex], items[selectedIndex]];
    if (targetSection === "team") items.forEach((item, order) => { item.display_order = order; });
    if (targetSection === "roadmap") items.forEach((item, order) => { item.number = String(order + 1).padStart(2, "0"); });
    await persist({ ...content, [targetSection]: items }, targetSection, "Display order updated.");
  }

  function openNew(targetSection: Section) {
    setSaveError(""); setMessage("");
    setEditing({ section: targetSection, index: -1, item: emptyItem(targetSection, content[targetSection].length) });
  }

  if (loading) return <div className="admin-company-loading">Loading company content…</div>;
  if (loadError) return <div className="admin-company-load-error"><p role="alert">{loadError}</p><button type="button" onClick={() => { setLoading(true); setLoadError(""); setRetry((value) => value + 1); }}>Retry</button></div>;

  const tabs: { key: Section; label: string }[] = [{ key: "team", label: "Team members" }, { key: "careers", label: "Careers" }, { key: "roadmap", label: "Roadmap" }];
  return <div className="admin-company-manager">
    <nav className="admin-company-tabs" aria-label="Company content sections" role="tablist">{tabs.map((tab) => <button key={tab.key} role="tab" aria-selected={section === tab.key} type="button" className={section === tab.key ? "is-active" : ""} onClick={() => { setSection(tab.key); setMessage(""); setSaveError(""); }}>{tab.label}<span>{content[tab.key].length}</span></button>)}</nav>
    <section className="admin-panel admin-company-panel" aria-labelledby="company-section-title">
      <header><div><h3 id="company-section-title">{sectionLabels[section]}</h3><p>{section === "team" ? "Manage profiles displayed on your public Team page." : section === "careers" ? "Create and manage job openings displayed on your Careers page." : "Arrange roadmap stages in the order they appear publicly."}</p></div>
        {section !== "roadmap" && <button type="button" className="admin-company-primary" onClick={() => openNew(section)}>+ {section === "team" ? "Add member" : "Create job"}</button>}
      </header>
      {saveError && <p className="admin-company-banner is-error" role="alert">{saveError}</p>}
      {message && <p className="admin-company-banner" role="status">{message}</p>}
      {section === "team" && <TeamTable items={currentItems} onEdit={(item, index) => setEditing({ section, item, index })} onDelete={(index) => deleteItem(section, index)} onMove={(index, direction) => move(section, index, direction)} />}
      {section === "careers" && <CareerList items={currentItems} onEdit={(item, index) => setEditing({ section, item, index })} onDelete={(index) => deleteItem(section, index)} onStatus={updateStatus} />}
      {section === "roadmap" && <RoadmapList items={currentItems} onEdit={(item, index) => setEditing({ section, item, index })} onAdd={() => openNew(section)} onDelete={(index) => deleteItem(section, index)} onMove={(index, direction) => move(section, index, direction)} onCurrent={(index) => { const items = content.roadmap.map((item, i) => ({ ...item, current: i === index, status: i === index ? "In Progress" : ["In Progress", "Current foundation stage"].includes(str(item, "status")) ? "Planned" : item.status })); void persist({ ...content, roadmap: items }, "roadmap", "Current stage updated."); }} />}
    </section>
    {editing && <ItemModal key={`${editing.section}-${editing.index}`} editing={editing} pending={saving} error={saveError} onClose={() => { setEditing(null); setSaveError(""); }} onSave={saveItem} />}
  </div>;
}

function Avatar({ item }: { item: Item }) {
  const image = str(item, "image");
  const name = str(item, "name");
  return image ? <Image className="admin-company-avatar" src={image} alt="" width={40} height={40} unoptimized /> : <span className="admin-company-avatar is-empty">{name.slice(0, 1).toUpperCase() || "?"}</span>;
}

function Status({ value }: { value: string }) {
  return <span className={`admin-company-status ${value.toLowerCase().replace(/[^a-z]+/g, "-")}`}>{value}</span>;
}

function TeamTable({ items, onEdit, onDelete, onMove }: { items: { item: Item; index: number }[]; onEdit: (item: Item, index: number) => void; onDelete: (index: number) => void; onMove: (index: number, direction: -1 | 1) => void }) {
  return <div className="admin-company-table-wrap"><table className="admin-company-table"><thead><tr><th>Member</th><th>Department</th><th>Status</th><th>Order</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{items.map(({ item, index }, order) => <tr key={`${str(item, "name")}-${index}`}><td><div className="admin-company-person"><Avatar item={item} /><span><strong>{str(item, "name") || "Unnamed member"}</strong><small>{str(item, "role") || "Position not set"}</small></span></div></td><td>{str(item, "department") || "—"}</td><td><Status value={visibleStatus(item, "team")} /></td><td><div className="admin-company-order"><button type="button" aria-label="Move up" disabled={order === 0} onClick={() => onMove(index, -1)}>↑</button><button type="button" aria-label="Move down" disabled={order === items.length - 1} onClick={() => onMove(index, 1)}>↓</button></div></td><td><div className="admin-company-row-actions"><button type="button" onClick={() => onEdit(item, index)}>Edit</button><button type="button" className="is-danger" onClick={() => onDelete(index)}>Delete</button></div></td></tr>)}</tbody></table>{!items.length && <EmptyState title="No team members yet" detail="Add a member to show them on your public Team page." action="Add member" onAction={() => onEdit(emptyItem("team", 0), -1)} />}</div>;
}

function CareerList({ items, onEdit, onDelete, onStatus }: { items: { item: Item; index: number }[]; onEdit: (item: Item, index: number) => void; onDelete: (index: number) => void; onStatus: (index: number, status: string) => void }) {
  return <div className="admin-company-table-wrap"><table className="admin-company-table"><thead><tr><th>Job opening</th><th>Department</th><th>Type · Location</th><th>Status</th><th>Updated</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{items.map(({ item, index }) => { const status = visibleStatus(item, "careers"); return <tr key={`${str(item, "title")}-${index}`}><td><strong>{str(item, "title") || "Untitled job"}</strong></td><td>{str(item, "department") || "—"}</td><td>{[str(item, "type"), str(item, "location")].filter(Boolean).join(" · ") || "—"}</td><td><Status value={status} /></td><td>{dateLabel(item.updated_at)}</td><td><div className="admin-company-row-actions"><button type="button" onClick={() => onEdit(item, index)}>Edit</button>{status === "Published" ? <button type="button" onClick={() => onStatus(index, "Draft")}>Unpublish</button> : status === "Closed" ? <button type="button" onClick={() => onStatus(index, "Draft")}>Reopen</button> : <button type="button" onClick={() => onStatus(index, "Published")}>Publish</button>}{status !== "Closed" && <button type="button" onClick={() => onStatus(index, "Closed")}>Close</button>}<button type="button" className="is-danger" onClick={() => onDelete(index)}>Delete</button></div></td></tr>; })}</tbody></table>{!items.length && <EmptyState title="No job openings yet" detail="Create a role when you’re ready to hire." action="Create job" onAction={() => onEdit(emptyItem("careers", 0), -1)} />}</div>;
}

function RoadmapList({ items, onEdit, onAdd, onDelete, onMove, onCurrent }: { items: { item: Item; index: number }[]; onEdit: (item: Item, index: number) => void; onAdd: () => void; onDelete: (index: number) => void; onMove: (index: number, direction: -1 | 1) => void; onCurrent: (index: number) => void }) {
  return <div className="admin-company-roadmap"><div className="admin-company-roadmap-head"><p>Stages appear on the public roadmap in this order.</p><button type="button" className="admin-company-primary" onClick={onAdd}>+ Add stage</button></div>{items.length ? <ol className="admin-company-stage-list">{items.map(({ item, index }, order) => <li className="admin-company-stage" key={`${str(item, "number")}-${index}`}><div className="admin-company-stage-number">{str(item, "number") || String(order + 1).padStart(2, "0")}</div><div className="admin-company-stage-main"><div className="admin-company-stage-title"><strong>{str(item, "title") || "Untitled stage"}</strong>{Boolean(item.current) && <span className="admin-company-current">Current</span>}</div><p>{str(item, "year") || "Timeline not set"}<span>·</span><Status value={visibleStatus(item, "roadmap")} /></p><small>{Array.isArray(item.milestones) ? item.milestones.length : 0} milestones</small></div><div className="admin-company-stage-actions"><div className="admin-company-order"><button type="button" aria-label="Move stage up" disabled={order === 0} onClick={() => onMove(index, -1)}>↑</button><button type="button" aria-label="Move stage down" disabled={order === items.length - 1} onClick={() => onMove(index, 1)}>↓</button></div><button type="button" onClick={() => onEdit(item, index)}>Edit</button>{!item.current && <button type="button" onClick={() => onCurrent(index)}>Set current</button>}<button type="button" className="is-danger" onClick={() => onDelete(index)}>Delete</button></div></li>)}</ol> : <EmptyState title="No roadmap stages yet" detail="Add a stage to build your company roadmap." action="Add stage" onAction={onAdd} />}</div>;
}

function EmptyState({ title, detail, action, onAction }: { title: string; detail: string; action: string; onAction: () => void }) {
  return <div className="admin-company-empty"><strong>{title}</strong><p>{detail}</p><button type="button" className="admin-company-primary" onClick={onAction}>+ {action}</button></div>;
}

function ItemModal({ editing, pending, error, onClose, onSave }: { editing: { section: Section; index: number; item: Item }; pending: boolean; error: string; onClose: () => void; onSave: (item: Item) => void }) {
  const [item, setItem] = useState<Item>(editing.item);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const section = editing.section;
  const set = (field: string, value: unknown) => setItem((current) => ({ ...current, [field]: value }));
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);
  const field = (label: string, key: string, required = false, placeholder = "") => <label className={fieldClass}>{label}<input className={inputClass} value={str(item, key)} onChange={(event) => set(key, event.target.value)} required={required} placeholder={placeholder} /></label>;
  async function uploadPhoto(file: File | undefined) {
    if (!file) return;
    setPhotoError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setPhotoError("Choose a JPG, PNG, or WebP image."); return; }
    if (file.size > 5 * 1024 * 1024) { setPhotoError("Photo must be 5 MB or smaller."); return; }
    setUploadingPhoto(true);
    const extension = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
    const path = `team-members/${crypto.randomUUID()}.${extension}`;
    try {
      const supabase = createClient();
      const { data, error: uploadError } = await supabase.storage.from("company-team-photos").upload(path, file, { cacheControl: "31536000", contentType: file.type, upsert: false });
      if (uploadError || !data) { setPhotoError(uploadError?.message || "Photo upload failed. Please try again."); return; }
      set("image", supabase.storage.from("company-team-photos").getPublicUrl(data.path).data.publicUrl);
    } catch {
      setPhotoError("Photo upload failed. Check your connection and try again.");
    } finally {
      setUploadingPhoto(false);
    }
  }
  return <div className="admin-company-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="admin-company-modal" role="dialog" aria-modal="true" aria-labelledby="company-modal-title"><header><div><h2 id="company-modal-title">{editing.index < 0 ? "Add" : "Edit"} {section === "team" ? "team member" : section === "careers" ? "job opening" : "roadmap stage"}</h2><p>Changes are saved to the public Company pages.</p></div><button type="button" className="admin-company-modal-close" aria-label="Close" onClick={onClose}>×</button></header>
    <form onSubmit={(event) => { event.preventDefault(); onSave(item); }}>
      {section === "team" && <div className="admin-company-modal-grid">{field("Full name", "name", true)}{field("Position", "role", true)}{field("Department", "department", false, "e.g. Engineering")}<div className={`${fieldClass} is-wide`}>Profile photo<div className="admin-company-photo-field">{str(item, "image") ? <Image className="admin-company-photo-preview" src={str(item, "image")} alt="Team member preview" width={72} height={72} unoptimized /> : <span className="admin-company-photo-preview is-empty">Photo</span>}<div className="admin-company-photo-controls"><label className={fieldClass}>Photo URL<input className={inputClass} value={str(item, "image")} onChange={(event) => set("image", event.target.value)} placeholder="Paste image URL or upload below" /></label><label className="admin-company-upload">{uploadingPhoto ? "Uploading…" : "Upload photo"}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploadingPhoto} onChange={(event) => { void uploadPhoto(event.target.files?.[0]); event.currentTarget.value = ""; }} /></label><small>JPG, PNG, or WebP · max 5 MB</small>{str(item, "image") && <button type="button" className="admin-company-photo-remove" onClick={() => set("image", "")}>Remove photo</button>}</div></div>{photoError && <p className="admin-company-upload-error" role="alert">{photoError}</p>}</div><label className={fieldClass}>LinkedIn URL<input className={inputClass} type="url" value={str(item, "linkedin")} onChange={(event) => set("linkedin", event.target.value)} placeholder="https://…" /></label><label className={fieldClass}>Status<select className={inputClass} value={str(item, "status") || "Active"} onChange={(event) => set("status", event.target.value)}><option>Active</option><option>Inactive</option></select></label><label className={`${fieldClass} is-wide`}>Short bio<textarea className={inputClass} rows={3} value={str(item, "bio")} onChange={(event) => set("bio", event.target.value)} required /></label></div>}
      {section === "careers" && <div className="admin-company-modal-grid">{field("Job title", "title", true)}{field("Department", "department", editing.index < 0, "e.g. Engineering")}<label className={fieldClass}>Employment type<select className={inputClass} value={str(item, "type") || "Full-time"} onChange={(event) => set("type", event.target.value)}><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option></select></label>{field("Location", "location", true, "Remote / Yangon")}<label className={fieldClass}>Application URL or email<input className={inputClass} value={str(item, "apply_url")} onChange={(event) => set("apply_url", event.target.value)} required placeholder="mailto:jobs@example.com" /></label><label className={`${fieldClass} is-wide`}>Job description<textarea className={inputClass} rows={5} value={str(item, "description")} onChange={(event) => set("description", event.target.value)} required /></label><label className={fieldClass}>Status<select className={inputClass} value={str(item, "status") || (editing.index < 0 ? "Draft" : "Published")} onChange={(event) => set("status", event.target.value)}><option>Draft</option><option>Published</option><option>Closed</option></select></label></div>}
      {section === "roadmap" && <div className="admin-company-modal-grid">{field("Stage number", "number", true)}{field("Timeline", "year", true, "2029–2030")}{field("Stage title", "title", true)}<label className={fieldClass}>Status<select className={inputClass} value={str(item, "status") || "Planned"} onChange={(event) => set("status", event.target.value)}><option>Planned</option><option>In Progress</option><option>Completed</option></select></label><label className={fieldClass}>Branch side<select className={inputClass} value={str(item, "side") || "left"} onChange={(event) => set("side", event.target.value)}><option value="left">Left</option><option value="right">Right</option></select></label><label className="admin-company-current-toggle"><input type="checkbox" checked={Boolean(item.current)} onChange={(event) => { set("current", event.target.checked); if (event.target.checked) set("status", "In Progress"); }} /> Set as current stage</label><label className={`${fieldClass} is-wide`}>Milestones<div className="admin-company-milestones">{(Array.isArray(item.milestones) ? item.milestones as string[] : []).map((milestone, index, all) => <div className="admin-company-milestone" key={`${index}-${milestone}`}><input className={inputClass} value={milestone} aria-label={`Milestone ${index + 1}`} onChange={(event) => set("milestones", all.map((entry, i) => i === index ? event.target.value : entry))} /><div className="admin-company-order"><button type="button" aria-label="Move milestone up" disabled={index === 0} onClick={() => set("milestones", all.map((entry, i) => i === index - 1 ? all[index] : i === index ? all[index - 1] : entry))}>↑</button><button type="button" aria-label="Move milestone down" disabled={index === all.length - 1} onClick={() => set("milestones", all.map((entry, i) => i === index + 1 ? all[index] : i === index ? all[index + 1] : entry))}>↓</button></div><button type="button" className="admin-company-icon-danger" aria-label="Remove milestone" onClick={() => set("milestones", all.filter((_, i) => i !== index))}>×</button></div>)}<button type="button" className="admin-company-add-milestone" onClick={() => set("milestones", [...(Array.isArray(item.milestones) ? item.milestones as string[] : []), ""])}>+ Add milestone</button></div></label></div>}
      {error && <p className="admin-company-message is-error" role="alert">{error}</p>}
      <footer><button type="button" className="admin-company-cancel" onClick={onClose}>Cancel</button><button type="submit" className="admin-company-primary" disabled={pending || uploadingPhoto}>{pending ? "Saving…" : uploadingPhoto ? "Uploading photo…" : editing.index < 0 ? "Create" : "Save changes"}</button></footer>
    </form>
  </section></div>;
}
