import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { vendorsApi } from "../api/client";
import Alert from "../components/Alert";
import Badge from "../components/Badge";
import Button from "../components/Button";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";
import PageHeader from "../components/PageHeader";
import VendorForm from "../components/VendorForm";
import { STATUS_COLORS } from "../constants";

export default function VendorsPage() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const loadVendors = async () => {
    setLoading(true);
    setError("");
    try {
      setVendors(await vendorsApi.list());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVendors();
  }, []);

  const handleCreate = async (data) => {
    setSaving(true);
    setError("");
    try {
      await vendorsApi.create(data);
      setShowModal(false);
      await loadVendors();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete vendor "${name}"?`)) return;
    try {
      await vendorsApi.remove(id);
      await loadVendors();
    } catch (err) {
      setError(err.message);
    }
  };

  const filtered = vendors.filter((v) => {
    const q = search.toLowerCase();
    return (
      v.name.toLowerCase().includes(q) ||
      v.email.toLowerCase().includes(q) ||
      v.category.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <PageHeader
        title="Vendors"
        subtitle="Manage field service vendors and their profiles"
        actionLabel="+ Add Vendor"
        onAction={() => setShowModal(true)}
      />

      <Alert message={error} onDismiss={() => setError("")} />

      <div className="toolbar">
        <input
          className="search-input"
          placeholder="Search by name, email, or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No vendors found"
          description={
            search ? "Try a different search term." : "Add your first vendor to get started."
          }
          action={
            !search && <Button onClick={() => setShowModal(true)}>+ Add Vendor</Button>
          }
        />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Locations</th>
                <th>Rating</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((vendor) => (
                <tr key={vendor.id}>
                  <td>
                    <Link to={`/vendors/${vendor.id}`} className="link">
                      {vendor.name}
                    </Link>
                    <div className="muted small">{vendor.email}</div>
                  </td>
                  <td>{vendor.category}</td>
                  <td>{vendor.operatingLocation?.join(", ") || "—"}</td>
                  <td>{vendor.rating}/5</td>
                  <td>
                    <Badge label={vendor.status} variant={STATUS_COLORS[vendor.status]} />
                  </td>
                  <td>
                    <div className="row-actions">
                      <Link to={`/vendors/${vendor.id}`}>
                        <Button variant="ghost">View</Button>
                      </Link>
                      <Button
                        variant="danger"
                        onClick={() => handleDelete(vendor.id, vendor.name)}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <Modal title="Add Vendor" onClose={() => setShowModal(false)}>
          <VendorForm
            onSubmit={handleCreate}
            onCancel={() => setShowModal(false)}
            loading={saving}
          />
        </Modal>
      )}
    </div>
  );
}