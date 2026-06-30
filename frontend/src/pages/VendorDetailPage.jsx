import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { vendorsApi } from "../api/client";
import Alert from "../components/Alert";
import Badge from "../components/Badge";
import Button from "../components/Button";
import DocumentForm from "../components/DocumentForm";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";
import VendorForm from "../components/VendorForm";
import { STATUS_COLORS } from "../constants";

export default function VendorDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vendor, setVendor] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editModal, setEditModal] = useState(false);
  const [docModal, setDocModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [vendorData, docs] = await Promise.all([
        vendorsApi.get(id),
        vendorsApi.listDocuments(id),
      ]);
      setVendor(vendorData);
      setDocuments(docs);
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
      await vendorsApi.update(id, data);
      setEditModal(false);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleUploadDoc = async (data) => {
    setSaving(true);
    try {
      await vendorsApi.uploadDocument(id, data);
      setDocModal(false);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Delete vendor "${vendor.name}"?`)) return;
    try {
      await vendorsApi.remove(id);
      navigate("/vendors");
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!vendor) return <Alert message={error || "Vendor not found"} />;

  return (
    <div>
      <div className="breadcrumb">
        <Link to="/vendors">Vendors</Link>
        <span>/</span>
        <span>{vendor.name}</span>
      </div>

      <div className="detail-header">
        <div>
          <h1>{vendor.name}</h1>
          <div className="detail-meta">
            <Badge label={vendor.status} variant={STATUS_COLORS[vendor.status]} />
            <span className="muted">{vendor.category}</span>
          </div>
        </div>
        <div className="row-actions">
          <Button variant="ghost" onClick={() => setEditModal(true)}>
            Edit
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </div>

      <Alert message={error} onDismiss={() => setError("")} />

      <div className="detail-grid">
        <section className="panel">
          <h2>Profile</h2>
          <dl className="detail-list">
            <div>
              <dt>Email</dt>
              <dd>{vendor.email}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{vendor.phone}</dd>
            </div>
            <div>
              <dt>Type</dt>
              <dd>{vendor.type}</dd>
            </div>
            <div>
              <dt>Contact</dt>
              <dd>{vendor.contactDetails || "—"}</dd>
            </div>
            <div>
              <dt>Locations</dt>
              <dd>{vendor.operatingLocation?.join(", ") || "—"}</dd>
            </div>
            <div>
              <dt>Rating</dt>
              <dd>{vendor.rating}/5</dd>
            </div>
            <div>
              <dt>Experience</dt>
              <dd>{vendor.experience != null ? `${vendor.experience} years` : "—"}</dd>
            </div>
          </dl>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2>Documents</h2>
            <Button onClick={() => setDocModal(true)}>+ Upload</Button>
          </div>
          {documents.length === 0 ? (
            <p className="muted">No documents uploaded yet.</p>
          ) : (
            <div className="doc-list">
              {documents.map((doc) => (
                <div key={doc.id} className="doc-card">
                  <strong>{doc.documentType}</strong>
                  {doc.documentUrl && (
                    <a href={doc.documentUrl} target="_blank" rel="noreferrer">
                      View document
                    </a>
                  )}
                  {doc.UID && <span className="muted">UID: {doc.UID}</span>}
                  <span className="muted small">
                    Added {new Date(doc.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {editModal && (
        <Modal title="Edit Vendor" onClose={() => setEditModal(false)}>
          <VendorForm
            initial={vendor}
            onSubmit={handleUpdate}
            onCancel={() => setEditModal(false)}
            loading={saving}
          />
        </Modal>
      )}

      {docModal && (
        <Modal title="Upload Document" onClose={() => setDocModal(false)}>
          <DocumentForm
            onSubmit={handleUploadDoc}
            onCancel={() => setDocModal(false)}
            loading={saving}
          />
        </Modal>
      )}
    </div>
  );
}