import { useState } from "react";
import { VENDOR_CATEGORIES, VENDOR_STATUSES } from "../constants";
import { ModalActions } from "./Modal";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  type: "",
  category: VENDOR_CATEGORIES[0],
  contactDetails: "",
  operatingLocation: "",
  rating: "4",
  status: "Registered",
  experience: "",
};

export default function VendorForm({ initial, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    ...initial,
    operatingLocation: Array.isArray(initial?.operatingLocation)
      ? initial.operatingLocation.join(", ")
      : initial?.operatingLocation || "",
    rating: String(initial?.rating ?? "4"),
    experience: initial?.experience != null ? String(initial.experience) : "",
  }));

  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      rating: parseFloat(form.rating),
      experience: form.experience ? parseInt(form.experience, 10) : null,
      operatingLocation: form.operatingLocation
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      <div className="form-grid">
        <label>
          Name
          <input value={form.name} onChange={update("name")} required />
        </label>
        <label>
          Email
          <input type="email" value={form.email} onChange={update("email")} required />
        </label>
        <label>
          Phone
          <input value={form.phone} onChange={update("phone")} required />
        </label>
        <label>
          Type
          <input value={form.type} onChange={update("type")} placeholder="Contractor" required />
        </label>
        <label>
          Category
          <select value={form.category} onChange={update("category")} required>
            {VENDOR_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select value={form.status} onChange={update("status")} required>
            {VENDOR_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label>
          Rating (0–5)
          <input
            type="number"
            min="0"
            max="5"
            step="0.1"
            value={form.rating}
            onChange={update("rating")}
            required
          />
        </label>
        <label>
          Experience (years)
          <input
            type="number"
            min="0"
            value={form.experience}
            onChange={update("experience")}
            placeholder="Optional"
          />
        </label>
        <label className="full-width">
          Contact Details
          <input
            value={form.contactDetails}
            onChange={update("contactDetails")}
            placeholder="Primary contact name and role"
          />
        </label>
        <label className="full-width">
          Operating Locations
          <input
            value={form.operatingLocation}
            onChange={update("operatingLocation")}
            placeholder="New York, Boston, Chicago"
            required
          />
        </label>
      </div>
      <ModalActions onCancel={onCancel} loading={loading} />
    </form>
  );
}