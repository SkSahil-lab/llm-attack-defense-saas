import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "tertiary" | "danger";
  icon?: ReactNode;
  block?: boolean;
};

export function Button({ type = "button", variant = "secondary", icon, block = false, className = "", children, ...props }: ButtonProps) {
  return (
    <button type={type} className={`button button-${variant} ${block ? "button-block" : ""} ${className}`.trim()} {...props}>
      {children}
      {icon && <span aria-hidden="true">{icon}</span>}
    </button>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <span className="section-kicker">{children}</span>;
}

export function StatusLabel({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "info" | "warning" | "success" }) {
  return <span className={`status-label status-${tone}`}><i aria-hidden="true" />{children}</span>;
}

export function PageHeading({ eyebrow, title, description, action }: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="overline">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ icon, title, description, action }: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <span className="empty-symbol" aria-hidden="true">{icon}</span>
      <strong>{title}</strong>
      <p>{description}</p>
      {action}
    </div>
  );
}

export function PreviewNotice({ children }: { children: ReactNode }) {
  return (
    <div className="preview-notice" role="note">
      <span className="notice-symbol" aria-hidden="true">i</span>
      <span>{children}</span>
    </div>
  );
}
