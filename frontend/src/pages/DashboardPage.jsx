import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { healthCheck, vendorsApi, workReqApi } from "../api/client";
import Badge from "../components/Badge";
import LoadingSpinner from "../components/LoadingSpinner";
import { PRIORITY_COLORS, STATUS_COLORS } from "../constants";

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [apiStatus, setApiStatus] = useState("checking");
  const [vendors, setVendors] = useState([]);
  const [workReqs, setWorkReqs] = useState([]);

  useEffect(() => {
    async function load() {
      try {
        const [vendorData, workData] = await Promise.all([
          vendorsApi.list(),
          workReqApi.list(),
        ]);
        setVendors(vendorData);
        setWorkReqs(workData);
      } catch {
        setApiStatus("error");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <LoadingSpinner label="Loading dashboard..." />;

  const approvedVendors = vendors.filter((v) => v.status === "Approved").length;
  const unassigned = workReqs.filter((w) => !w.vendorId).length;
  const critical = workReqs.filter((w) => w.priority === "CRITICAL").length;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Overview of vendors and active work requirements</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Vendors</span>
          <span className="stat-value">{vendors.length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Approved Vendors</span>
          <span className="stat-value">{approvedVendors}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Work Requirements</span>
          <span className="stat-value">{workReqs.length}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Unassigned Work</span>
          <span className="stat-value">{unassigned}</span>
        </div>
        <div className="stat-card stat-card-alert">
          <span className="stat-label">Critical Priority</span>
          <span className="stat-value">{critical}</span>
        </div>
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-header">
            <h2>Recent Work Requirements</h2>
            <Link to="/work-requirements">View all</Link>
          </div>
          {workReqs.length === 0 ? (
            <p className="muted">No work requirements yet.</p>
          ) : (
            <div className="list">
              {workReqs.slice(0, 5).map((req) => (
                <Link key={req.id} to={`/work-requirements/${req.id}`} className="list-item">
                  <div>
                    <strong>{req.title}</strong>
                    <span className="muted">
                      {req.location} · ${req.estimatedValue.toLocaleString()}
                    </span>
                  </div>
                  <Badge label={req.priority} variant={PRIORITY_COLORS[req.priority]} />
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2>Top Vendors</h2>
            <Link to="/vendors">View all</Link>
          </div>
          {vendors.length === 0 ? (
            <p className="muted">No vendors yet.</p>
          ) : (
            <div className="list">
              {[...vendors]
                .sort((a, b) => b.rating - a.rating)
                .slice(0, 5)
                .map((vendor) => (
                  <Link key={vendor.id} to={`/vendors/${vendor.id}`} className="list-item">
                    <div>
                      <strong>{vendor.name}</strong>
                      <span className="muted">
                        {vendor.category} · {vendor.rating}/5
                      </span>
                    </div>
                    <Badge label={vendor.status} variant={STATUS_COLORS[vendor.status]} />
                  </Link>
                ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}