import CompanyContentManager from "@/components/admin/company-content-manager";

export const instant = false;

export default function CompanyAdminPage() {
  return <div className="admin-page">
    <div className="admin-page-intro"><p>Manage the content shown on your public company pages.</p></div>
    <CompanyContentManager />
  </div>;
}
