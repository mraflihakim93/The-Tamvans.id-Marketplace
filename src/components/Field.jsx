export default function Field({ label, error, hint, children, htmlFor }) {
  return (
    <label className={`field ${error ? 'has-error' : ''}`} htmlFor={htmlFor}>
      <span className="field-label">{label}</span>
      {children}
      {error ? (
        <span className="field-error">{error}</span>
      ) : hint ? (
        <span className="field-hint">{hint}</span>
      ) : null}
    </label>
  )
}
