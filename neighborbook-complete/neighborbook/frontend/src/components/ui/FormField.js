import './FormField.css';

export default function FormField({ label, error, children, hint }) {
  return (
    <div className={`form-field ${error ? 'form-field--error' : ''}`}>
      {label && <label className="form-field__label">{label}</label>}
      {children}
      {hint && !error && <span className="form-field__hint">{hint}</span>}
      {error && <span className="form-field__error">{error}</span>}
    </div>
  );
}

export function Input({ className = '', ...props }) {
  return <input className={`form-input ${className}`} {...props} />;
}
export function Textarea({ className = '', ...props }) {
  return <textarea className={`form-input form-textarea ${className}`} {...props} />;
}
export function Select({ className = '', children, ...props }) {
  return <select className={`form-input ${className}`} {...props}>{children}</select>;
}
