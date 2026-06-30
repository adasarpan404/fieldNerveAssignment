import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { workReqApi } from "../api/client";
import Alert from "../components/Alert";
import Badge from "../components/Badge";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";
import PageHeader from "../components/PageHeader";
import WorkReqForm from "../components/WorkReqForm";
import { PRIORITY_COLORS } from "../constants";

export default function WorkReqsPage() {
  const [workReqs, setWorkReqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("all");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setWorkReqs(await workReqApi.list());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (data) => {
    setSaving(true);
    try {
      await workReqApi.create(data);
      setShowModal(false);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!confirm(`Delete work requirement "${title}"?`)) return;
    try {
      await workReqApi.remove(id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const filtered = workReqs.filter((req) => {
    if (filter === "unassigned") return !req.vendorId;
    if (filter === "critical") return req.priority === "CRITICAL";
    return true;
  });

  return (
    <div>
      <PageHeader
        title="Work Requirements"
        subtitle="Create and manage field work requests"
        actionLabel="+ New Requirement"
        onAction={() => setShowModal(true)}
      />

      <Alert message={error} onDismiss={() => setError("")} />

      <div className="toolbar">
        <div className="filter-tabs">
          {[
            { key: "all", label: "All" },
            { key: "unassigned", label: "Unassigned" },
            { key: "critical", label: "Critical" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`filter-tab ${filter === tab.key ? "active" : ""}`}
              onClick={() => setFilter(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No work requirements"
          description="Create a new work requirement to get started."
          action={<Button onClick={() => setShowModal(true)}>+ New Requirement</Button>}
        />
      ) : (
        <div className="cards-grid">
          {filtered.map((req) => (
            <article key={req.id} className="work-card">
              <div className="work-card-header">
                <Badge label={req.priority} variant={PRIORITY_COLORS[req.priority]} />
                {req.vendorId ? (
                  <span className="assigned-tag">Assigned</span>
                ) : (
                  <span className="unassigned-tag">Unassigned</span>
                )}
              </div>
              <h3>
                <Link to={`/work-requirements/${req.id}`}>{req.title}</Link>
              </h3>
              <p className="muted">{req.category}</p>
              <div className="work-card-details">
                <span>{req.location}</span>
                <span>${req.estimatedValue.toLocaleString()}</span>
                <span>{new Date(req.expectedStartDate).toLocaleDateString()}</span>
              </div>
              <div className="work-card-actions">
                <Link to={`/work-requirements/${req.id}`}>
                  <Button variant="ghost">Details</Button>
                </Link>
                <Button variant="danger" onClick={() => handleDelete(req.id, req.title)}>
                  Delete
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      {showModal && (
        <Modal title="New Work Requirement" onClose={() => setShowModal(false)}>
          <WorkReqForm
            onSubmit={handleCreate}
            onCancel={() => setShowModal(false)}
            loading={saving}
          />
        </Modal>
      )}
    </div>
  );
}