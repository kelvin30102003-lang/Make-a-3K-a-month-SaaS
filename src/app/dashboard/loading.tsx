export default function DashboardLoading() {
  return (
    <div className="dashboard-stack dashboard-loading" aria-busy="true" aria-label="Loading dashboard">
      <div className="dashboard-skeleton dashboard-skeleton-heading" />
      <div className="dashboard-grid-4">
        {[0, 1, 2, 3].map((item) => <div className="dashboard-skeleton dashboard-skeleton-stat" key={item} />)}
      </div>
      <div className="dashboard-grid-2">
        {[0, 1].map((item) => <div className="dashboard-skeleton dashboard-skeleton-panel" key={item} />)}
      </div>
    </div>
  );
}
