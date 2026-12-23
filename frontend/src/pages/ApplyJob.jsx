import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { DashboardLayout } from '../components/Dashboard'
import { FormError } from '../components/StudentFields'
import axiosInstance from '../utils/axiosInstance'
import { companyName, formatPackage } from '../utils/placement'
import { errorText } from '../utils/session'
import { skillNames } from '../utils/studentProfile'
import useDashboardData from '../utils/useDashboardData'

const ApplyJob = () => {
  const { id } = useParams()
  const urls = useMemo(() => [`/api/jobs/${id}`, '/api/applications/my', '/api/students/me'], [id])
  const state = useDashboardData(urls)
  const [job, applications, student] = state.data || [{}, [], {}]
  const [result, setResult] = useState('') // 'sent' now, or 'before' when it was already sent from another device
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const applied = result || (applications.some((a) => (a.job?.id ?? a.jobId) === Number(id)) && 'before')

  const apply = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await axiosInstance.post('/api/applications', { job: { id: Number(id) } })
      setResult('sent')
    } catch (err) {
      const problem = errorText(err, 'Your application could not be sent. Please try again.')
      if (/already applied/i.test(problem)) setResult('before')
      else setError(problem)
    } finally {
      setBusy(false)
    }
  }

  const shared = [
    ['Passenger', student.user?.name],
    ['College', student.college],
    ['Branch', student.branch],
    ['CGPA', student.cgpa],
    ['Skills', skillNames(student).join(', ')],
    ['Resume', student.resumeUrl ? 'Your resume link' : null],
  ]

  return (
    <DashboardLayout role="student" title="Book your seat" subtitle="Check what the company will see, then apply" state={state}>
      <section className="ticket is-booking">
        <div className="ticket-sign">
          <span className="ticket-number" aria-hidden="true">1</span>
          <div>
            <h2>{job.title}</h2>
            <p>{companyName(job)} · {job.location || 'Location not given'} · {formatPackage(job.salary)}</p>
          </div>
        </div>
        <div className="ticket-body">
          <dl className="profile-list">
            {shared.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value == null || value === '' ? 'Not added' : value}</dd></div>
            ))}
          </dl>
          {applied ? (
            <p className="ticket-stamp" role="status">{result === 'sent' ? 'Booked. Your application is sent.' : 'You have already applied for this job.'}</p>
          ) : (
            <form onSubmit={apply}>
              <button type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send my application'}</button>
              <FormError>{error}</FormError>
            </form>
          )}
        </div>
        <div className="ticket-stub">
          {applied ? (
            <>
              <Link to="/student/applications">Follow my application</Link>
              <Link to="/student/jobs">Find more jobs</Link>
            </>
          ) : (
            <>
              <Link to="/student/profile">Something wrong? Edit my profile</Link>
              <Link to={`/student/jobs/${id}`}>Back to the job</Link>
            </>
          )}
        </div>
      </section>
    </DashboardLayout>
  )
}

export default ApplyJob
