export default function LoadingButton({
  loading = false,
  children,
  spinnerLabel = 'Memproses',
  disabled,
  className = '',
  type = 'button',
  ...rest
}) {
  const busy = Boolean(loading)
  const classes = ['ld-btn', className, busy ? 'is-loading' : ''].filter(Boolean).join(' ')

  return (
    <button
      {...rest}
      type={type}
      className={classes}
      disabled={disabled || busy}
      aria-busy={busy}
      aria-live="polite"
    >
      {busy && <span className="ld-spinner" aria-hidden="true" />}
      <span className={busy ? 'ld-label is-hidden' : 'ld-label'}>{children}</span>
      {busy && <span className="ld-busy-label">{spinnerLabel}...</span>}
    </button>
  )
}
