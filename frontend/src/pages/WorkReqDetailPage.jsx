import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { vendorsApi, workReqApi } from "../api/client";
import Alert from "../components/Alert";
import Badge from "../components/Badge";
import Button from "../components/Button";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";
import WorkReqForm from "../components/WorkReqForm";
import { PRIORITY_COLORS, STATUS_COLORS } from "../constants";

function formatRecommendation(content) {
  if (!content) return "";
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content.map((part) => part.text || part).join("");
  }
  return content.text || String(content);
}

export default function WorkReqDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [workReq, setWorkReq] = useState(null);
  const [assignedVendor, setAssignedVendor] = useState(null);
  const [vendors, setVendors] = useState([]);
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recommending, setRecommending] = useState(false);
  const [error, setError] = useState("");
  const [editModal, setEditModal] = useState(false);
  const [assignModal, setAssignModal] = useState(false);
  const [selectedVendorId, setSelectedVendorId] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const req = await workReqApi.get(id);
      setWorkReq(req);

      const allVendors = await vendorsApi.list();
      setVendors(allVendors.filter((v) => ["Approved", "Registered"].includes(v.status)));

      if (req.vendorId) {
        const vendor = allVendors.find((v) => v.id === req.vendorId);
        setAssignedVendor(vendor || null);
      } else {
        setAssignedVendor(null);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleUpdate = async (data) => {
    setSaving(true);
    try {
      await workReqApi.update(id, data);
      setEditModal(false);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAssign = async () => {
    if (!selectedVendorId) return;
    setSaving(true);
    try {
      await workReqApi.assignVendor(id, Number(selectedVendorId));
      setAssignModal(false);
      setRecommendations(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRecommend = async () => {
    setRecommending(true);
    setError("");
    try {
      const result = await workReqApi.recommendVendor(id);
      setRecommendations(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setRecommending(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Delete work requirement "${workReq.title}"?`)) return;
    try {
      await workReqApi.remove(id);
      navigate("/work-requirements");
    } catch (err) {
      setError(err.message);
    }
  };

  const assignTopPick = async (vendorId) => {
    setSaving(true);
    try {
      await workReqApi.assignVendor(id, vendorId);
      setRecommendations(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!workReq) return <Alert message={error || "Work requirement not found"} />;

  const topPick = recommendations?.data?.[0];

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/work-requirements">Work Requirements</Link>
        <span>/</span>
        <span>{workReq.title}</span>
      </div>

      <div className="detail-header">
        <div>
          <h1>{workReq.title}</h1>
          <div className="detail-meta">
            <Badge label={workReq.priority} variant={PRIORITY_COLORS[workReq.priority]} />
            <span className="muted">{workReq.category}</span>
          </div>
        </div>
        <div className="row-actions">
          <Button variant="ghost" onClick={() => setEditModal(true)}>
            Edit
          </Button>
          <Button onClick={handleRecommend} disabled={recommending}>
            {recommending ? "Analyzing..." : "Recommend Vendor"}
          </Button>
          <Button variant="ghost" onClick={() => setAssignModal(true)}>
            Assign Vendor
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </div>

      <Alert message={error} onDismiss={() => setError("")} />

      <div className="detail-grid">
        <section className="panel">
          <h2>Details</h2>
          <dl className="detail-list">
            <div>
              <dt>Location</dt>
              <dd>{workReq.location}</dd>
            </div>
            <div>
              <dt>Estimated Value</dt>
              <dd>${workReq.estimatedValue.toLocaleString()}</dd>
            </div>
            <div>
              <dt>Expected Start</dt>
              <dd>{new Date(workReq.expectedStartDate).toLocaleDateString()}</dd>
            </div>
            <div>
              <dt>Required Experience</dt>
              <dd>
                {workReq.requiredExperience != null
                  ? `${workReq.requiredExperience} years`
                  : "—"}
              </dd>
            </div>
            <div>
              <dt>Assigned Vendor</dt>
              <dd>
                {assignedVendor ? (
                  <Link to={`/vendors/${assignedVendor.id}`}>{assignedVendor.name}</Link>
                ) : (
                  "Not assigned"
                )}
              </dd>
            </div>
          </dl>
        </section>

        {recommendations && (
          <section className="panel recommendation-panel">
            <h2>AI Recommendation</h2>
            {topPick && (
              <div className="top-pick">
                <div className="top-pick-header">
                  <strong>{topPick.name}</strong>
                  <Badge label={topPick.status} variant={STATUS_COLORS[topPick.status]} />
                  <span className="score-badge">Score: {topPick.score}</span>
                </div>
                <p className="recommendation-text">
                  {formatRecommendation(recommendations.recommendation)}
                </p>
                {!workReq.vendorId && (
                  <Button onClick={() => assignTopPick(topPick.id)} disabled={saving}>
                    Assign {topPick.name}
                  </Button>
                )}
              </div>
            )}

            <h3>Ranked Vendors</h3>
            <div className="ranked-list">
              {recommendations.data.map((vendor, index) => (
                <div key={vendor.id} className="ranked-item">
                  <span className="rank">#{index + 1}</span>
                  <div>
                    <Link to={`/vendors/${vendor.id}`}>{vendor.name}</Link>
                    <span className="muted small">
                      {vendor.category} · {vendor.rating}/5 · Score {vendor.score}
                    </span>
                  </div>
                  {!workReq.vendorId && (
                    <Button variant="ghost" onClick={() => assignTopPick(vendor.id)} disabled={saving}>
                      Assign
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {editModal && (
        <Modal title="Edit Work Requirement" onClose={() => setEditModal(false)}>
          <WorkReqForm
            initial={workReq}
            onSubmit={handleUpdate}
            onCancel={() => setEditModal(false)}
            loading={saving}
          />
        </Modal>
      )}

      {assignModal && (
        <Modal title="Assign Vendor" onClose={() => setAssignModal(false)}>
          <div className="form">
            <label className="full-width">
              Select Vendor
              <select
                value={selectedVendorId}
                onChange={(e) => setSelectedVendorId(e.target.value)}
              >
                <option value="">Choose a vendor...</option>
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} — {v.category} ({v.status})
                  </option>
                ))}
              </select>
            </label>
            <div className="modal-actions">
              <Button variant="ghost" onClick={() => setAssignModal(false)} disabled={saving}>
                Cancel
              </Button>
              <Button onClick={handleAssign} disabled={!selectedVendorId || saving}>
                {saving ? "Assigning..." : "Assign"}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}