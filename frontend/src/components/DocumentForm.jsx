import { useState } from "react";
import { DOCUMENT_TYPES } from "../constants";
import { ModalActions } from "./Modal";

export default function DocumentForm({ onSubmit, onCancel, loading }) {
  const [form, setForm] = useState({
    documentType: DOCUMENT_TYPES[0],
    documentUrl: "",
    UID: "",
  });

  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      documentType: form.documentType,
      documentUrl: form.documentUrl || undefined,
      UID: form.UID || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      <div className="form-grid">
        <label className="full-width">
          Document Type
          <select value={form.documentType} onChange={update("documentType")} required>
            {DOCUMENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label>
          Document URL
          <input
            type="url"
            value={form.documentUrl}
            onChange={update("documentUrl")}
            placeholder="https://..."
          />
        </label>
        <label>
          UID
          <input value={form.UID} onChange={update("UID")} placeholder="DOC-12345" />
        </label>
      </div>
      <p className="form-hint">Provide at least a document URL or UID.</p>
      <ModalActions onCancel={onCancel} submitLabel="Upload" loading={loading} />
    </form>
  );
}