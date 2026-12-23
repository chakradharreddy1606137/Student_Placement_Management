import { useState } from 'react'
import { DashboardLayout } from '../components/Dashboard'
import { Field, FormError } from '../components/StudentFields'
import axiosInstance from '../utils/axiosInstance'
import { errorText } from '../utils/session'
import useDashboardData from '../utils/useDashboardData'

const URLS = ['/api/companies/me']

const CompanyProfile = () => {
  const state = useDashboardData(URLS)
  const [saved, setSaved] = useState(null)
  const [values, setValues] = useState(null) // null while not editing
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const company = saved || state.data?.[0]
  const bind = (name) => ({ value: values[name], onChange: (e) => setValues((prev) => ({ ...prev, [name]: e.target.value })) })

  const edit = () => {
    const { companyName, location, website, description } = company
    setValues({ companyName: companyName || '', location: location || '', website: website || '', description: description || '' })
    setError('')
    setMessage('')
  }

  const save = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const { data } = await axiosInstance.put('/api/companies/me', values, { params: { version: company.profileVersion } })
      setSaved(data)
      setValues(null)
      setMessage('Profile saved.')
    } catch (err) {
      setError(errorText(err, 'The profile could not be saved. Please try again.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <DashboardLayout
      role="company"
      title="Company profile"
      subtitle="Students see this next to your jobs"
      state={state}
      action={company && !values && <button className="dash-button" onClick={edit}>Edit profile</button>}
    >
      {message && <p className="form-success" role="status">{message}</p>}
      <section className="letterhead">
        {values ? (
          <form className="form-stack" onSubmit={save}>
            <Field label="Company name" required {...bind('companyName')} />
            <div className="form-grid">
              <Field label="Location" placeholder="Hyderabad" {...bind('location')} />
              <Field label="Website" placeholder="https://" {...bind('website')} />
            </div>
            <label className="form-field">
              <span>About the company</span>
              <textarea rows={6} placeholder="What you do and what a new colleague will work on" {...bind('description')} />
            </label>
            <FormError>{error}</FormError>
            <div className="form-actions">
              <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</button>
              <button type="button" className="dash-logout" onClick={() => setValues(null)} disabled={saving}>Cancel</button>
            </div>
          </form>
        ) : (
          <>
            <h2>{company?.companyName}</h2>
            <p className="long-text">{company?.description || 'Tell students what your company does. Choose "Edit profile" to add it.'}</p>
            <dl className="profile-list">
              <div><dt>Location</dt><dd>{company?.location || 'Not added'}</dd></div>
              <div>
                <dt>Website</dt>
                <dd>{/^https?:/.test(company?.website || '') ? <a href={company.website} target="_blank" rel="noreferrer">{company.website}</a> : company?.website || 'Not added'}</dd>
              </div>
              <div><dt>Contact email</dt><dd>{company?.user?.email || 'Not added'}</dd></div>
            </dl>
          </>
        )}
      </section>
    </DashboardLayout>
  )
}

export default CompanyProfile
