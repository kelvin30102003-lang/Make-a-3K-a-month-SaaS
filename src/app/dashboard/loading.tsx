type DashboardLoadingProps = { variant?: "overview" | "table" };

export default function DashboardLoading({ variant = "table" }: DashboardLoadingProps) {
  return (
    <div className="dashboard-stack dashboard-loading" aria-busy="true" aria-label="Loading dashboard">
      <div className="dashboard-skeleton dashboard-skeleton-heading" />
      {variant === "overview" ? <>
        <div className="dashboard-grid-4">{[0, 1, 2, 3].map((item) => <div className="dashboard-skeleton dashboard-skeleton-stat" key={item} />)}</div>
        <div className="dashboard-skeleton dashboard-skeleton-actions" />
        <div className="dashboard-grid-2">{[0, 1].map((item) => <div className="dashboard-skeleton dashboard-skeleton-panel" key={item} />)}</div>
        <div className="dashboard-skeleton dashboard-skeleton-panel" />
      </> : <>
        <div className="dashboard-skeleton dashboard-skeleton-toolbar" />
        <div className="dashboard-skeleton dashboard-skeleton-table" />
      </>}
    </div>
  );
}

export function ProfileLoading() {
  return <div className="dashboard-stack dashboard-loading" aria-busy="true" aria-label="Loading profile settings">
    <div className="dashboard-skeleton dashboard-skeleton-heading" />
    <section className="dashboard-skeleton dashboard-skeleton-profile"><span /><div><i /><i /><i /></div></section>
  </div>;
}
