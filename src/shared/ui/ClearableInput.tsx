import { useRef, type InputHTMLAttributes } from 'react'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
  value: string
  onChange: (value: string) => void
  /** The name of the button for a screen reader, e.g. "Clear the order number". */
  clearLabel: string
}

/** A small text field with an X inside it that empties it; the X is there only while something is typed. */
export function ClearableInput({ value, onChange, clearLabel, className, style, ...input }: Props) {
  const field = useRef<HTMLInputElement>(null)
  return (
    <div className="position-relative">
      <input
        {...input}
        ref={field}
        className={`form-control form-control-sm ${className ?? ''}`}
        // Room for the X, kept while it is away so the field does not change its width.
        style={{ ...style, paddingRight: '2rem' }}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value !== '' && (
        <button
          type="button"
          className="btn-close position-absolute top-50 end-0 translate-middle-y me-2"
          style={{ fontSize: '0.65rem' }}
          aria-label={clearLabel}
          title={clearLabel}
          onClick={() => {
            onChange('')
            field.current?.focus()
          }}
        />
      )}
    </div>
  )
}
