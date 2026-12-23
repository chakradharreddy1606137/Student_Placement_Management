const LATEST_YEAR = new Date().getFullYear() + 6

export function Field({ label, hint, ...input }) {
  return (
    <label className="form-field">
      <span>{label}</span>
      <input {...input} />
      {hint && <small>{hint}</small>}
    </label>
  )
}

/** Input for a code from an email or an authenticator app. */
export function CodeField({ value, onChange, label = '6-digit code', ...input }) {
  return (
    <Field
      label={label}
      required
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={12}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      {...input}
    />
  )
}

export function FormError({ children }) {
  return children ? (
    <p className="form-error" role="alert">
      {children}
    </p>
  ) : null
}

/** Profile inputs shared by sign-up and profile editing. */
export default function StudentFields({ values, onChange, cgpaLocked }) {
  const bind = (name) => ({ name, value: values[name], onChange: (e) => onChange(name, e.target.value) })

  return (
    <div className="form-grid">
      <Field label="Full name" required maxLength={100} autoComplete="name" {...bind('name')} />
      <Field label="College" required maxLength={150} autoComplete="organization" {...bind('college')} />
      <Field label="Degree" required maxLength={100} placeholder="B.Tech" {...bind('degree')} />
      <Field label="Branch" required maxLength={100} placeholder="CSE" {...bind('branch')} />
      <Field label="Graduation year" required type="number" min={2000} max={LATEST_YEAR} {...bind('graduationYear')} />
      <Field
        label="CGPA (out of 10)"
        required
        type="number"
        min={0}
        max={10}
        step={0.01}
        disabled={cgpaLocked}
        hint={cgpaLocked ? 'Locked because you have applied for a job.' : 'You cannot change this after your first application.'}
        {...bind('cgpa')}
      />
      <Field label="Phone number (optional)" type="tel" autoComplete="tel" maxLength={20} {...bind('phone')} />
      <Field
        label="Resume link (optional)"
        type="url"
        maxLength={255}
        placeholder="https://"
        hint="For example, a Google Drive link that recruiters can open."
        {...bind('resumeUrl')}
      />
    </div>
  )
}
