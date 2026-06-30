import { useState } from "react";
import { VENDOR_CATEGORIES, WORK_PRIORITIES } from "../constants";
import { ModalActions } from "./Modal";

const emptyForm = {
  title: "",
  category: VENDOR_CATEGORIES[0],
  location: "",
  estimatedValue: "",
  priority: "MEDIUM",
  expectedStartDate: "",
  requiredExperience: "",
};

function toDateInput(value) {
  if (!value) return "";
  const date = new Date(value);
  return date.toISOString().slice(0, 10);
}

export default function WorkReqForm({ initial, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    ...initial,
    estimatedValue: initial?.estimatedValue != null ? String(initial.estimatedValue) : "",
    expectedStartDate: toDateInput(initial?.expectedStartDate),
    requiredExperience:
      initial?.requiredExperience != null ? String(initial.requiredExperience) : "",
  }));

  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      estimatedValue: parseFloat(form.estimatedValue),
      expectedStartDate: new Date(form.expectedStartDate).toISOString(),
      requiredExperience: form.requiredExperience
        ? parseInt(form.requiredExperience, 10)
        : null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      <div className="form-grid">
        <label className="full-width">
          Title
          <input value={form.title} onChange={update("title")} required />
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
          Location
          <input value={form.location} onChange={update("location")} required />
        </label>
        <label>
          Estimated Value ($)
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.estimatedValue}
            onChange={update("estimatedValue")}
            required
          />
        </label>
        <label>
          Priority
          <select value={form.priority} onChange={update("priority")} required>
            {WORK_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <label>
          Expected Start Date
          <input
            type="date"
            value={form.expectedStartDate}
            onChange={update("expectedStartDate")}
            required
          />
        </label>
        <label>
          Required Experience (years)
          <input
            type="number"
            min="0"
            value={form.requiredExperience}
            onChange={update("requiredExperience")}
            placeholder="Optional"
          />
        </label>
      </div>
      <ModalActions onCancel={onCancel} loading={loading} />
    </form>
  );
}