export default function AdminLoading() {
  return <div className="admin-dashboard" aria-busy="true" aria-label="Loading admin page">
    <div className="admin-skeleton admin-skeleton-heading" />
    <div className="admin-stat-grid">{[0, 1, 2, 3].map((item) => <div key={item} className="admin-skeleton admin-skeleton-stat" />)}</div>
    <div className="admin-dashboard-grid is-equal"><div className="admin-skeleton admin-skeleton-chart" /><div className="admin-skeleton admin-skeleton-chart" /></div>
    <div className="admin-skeleton admin-skeleton-table" />
  </div>;
}
