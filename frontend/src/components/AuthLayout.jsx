import { Link } from "react-router-dom";

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth-page">
      <div className="auth-brand-panel">
        <div className="auth-brand-content">
          <div className="brand-icon auth-brand-icon">FN</div>
          <h1>Field Nerve</h1>
          <p>Manage vendors, work requirements, and field operations from one place.</p>
          <ul className="auth-features">
            <li>Vendor onboarding & compliance tracking</li>
            <li>Work requirement lifecycle management</li>
            <li>AI-powered vendor recommendations</li>
          </ul>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-form-container">
          <div className="auth-form-header">
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>
          {children}
          {footer && <div className="auth-footer">{footer}</div>}
        </div>
      </div>
    </div>
  );
}

export function AuthFooterLink({ text, linkText, to }) {
  return (
    <p className="auth-switch">
      {text}{" "}
      <Link to={to}>{linkText}</Link>
    </p>
  );
}