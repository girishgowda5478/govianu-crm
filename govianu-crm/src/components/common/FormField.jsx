export default function FormField({ label, htmlFor, required, error, hint, children, full }) {
  return (
    <div className={`field${full ? ' field-full' : ''}${error ? ' has-error' : ''}`}>
      <label htmlFor={htmlFor} className="field-label">
        {label}
        {required && <span className="req" aria-hidden="true"> *</span>}
      </label>
      {children}
      {error ? (
        <p className="field-error" id={`${htmlFor}-error`}>
          {error}
        </p>
      ) : (
        hint && <p className="field-hint">{hint}</p>
      )}
    </div>
  );
}
