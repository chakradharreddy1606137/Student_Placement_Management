import { useEffect, useRef, useState } from 'react'
import { DashboardLayout, ShowMore } from './Dashboard'
import axiosInstance from '../utils/axiosInstance'
import { errorText } from '../utils/session'
import useDashboardData from '../utils/useDashboardData'

const PAGE = 50
const text = (value) => (value == null || value === '' ? 'Not given' : value)

function Details({ title, rows, onClose }) {
  const dialog = useRef(null)
  useEffect(() => dialog.current.showModal(), [])
  return (
    <dialog ref={dialog} className="record" onClose={onClose} onClick={(e) => e.target === dialog.current && dialog.current.close()} aria-label={title}>
      <div>
        <h2>{title}</h2>
        <dl>
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{/^https?:/.test(value) ? <a href={value} target="_blank" rel="noreferrer">{value}</a> : text(value)}</dd>
            </div>
          ))}
        </dl>
        <button type="button" onClick={() => dialog.current.close()}>Close</button>
      </div>
    </dialog>
  )
}

/**
 * The log book of the control room: one searchable list with details and delete, used by all four office pages.
 * `filters` are optional buttons: { label, match }. `columns` and `details` give [label, value] pairs for one row. `urls` must be a constant with the list's own address.
 */
export default function RecordSheet({ title, noun, plural, urls, nameOf, columns, details, extra, filters = [] }) {
  const state = useDashboardData(urls)
  const [removed, setRemoved] = useState(() => new Set())
  const [open, setOpen] = useState(null)
  const [search, setSearch] = useState('')
  const [limit, setLimit] = useState(PAGE)
  const [filter, setFilter] = useState(0)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const all = (state.data?.[0] || []).filter((row) => !removed.has(row.id))
  const words = search.trim().toLowerCase()
  // While typing, names that start with the letters come first, then later words of a name, then other matches
  const rank = (row) => {
    const name = String(nameOf(row) || '').toLowerCase()
    return name.startsWith(words) ? 0 : name.includes(` ${words}`) ? 1 : 2
  }
  const matches = all
    .filter((row) => !filters[filter] || filters[filter].match(row))
    .filter((row) => columns(row).map(([, value]) => value).join(' ').toLowerCase().includes(words))
  const rows = words ? matches.sort((a, b) => rank(a) - rank(b)) : matches
  const labels = columns({}).map(([label]) => label)

  const run = async (question, action, done) => {
    if (!window.confirm(question)) return
    setMessage('')
    setError('')
    try {
      await action()
      setMessage(done)
    } catch (err) {
      setError(errorText(err, 'That did not work. Please try again.'))
    }
  }

  const remove = (row) =>
    run(
      `Delete ${noun} "${nameOf(row)}"? This cannot be undone.`,
      async () => {
        await axiosInstance.delete(`${urls[0]}/${row.id}`)
        setRemoved((prev) => new Set(prev).add(row.id))
      },
      `${nameOf(row)} is deleted.`
    )

  return (
    <DashboardLayout role="admin" title={title} subtitle={`${all.length} ${all.length === 1 ? noun : plural} on record`} state={state}>
      <div className="list-tools">
        <input type="search" aria-label={`Search ${plural}`} placeholder={`Search ${plural}`} value={search} onChange={(e) => setSearch(e.target.value)} />
        {filters.length > 0 && (
          <div className="skill-chips" role="group" aria-label={`Which ${plural} to show`}>
            {filters.map((f, i) => (
              <button key={f.label} type="button" className="skill-chip" aria-pressed={filter === i} onClick={() => setFilter(i)}>
                {f.label} ({all.filter(f.match).length})
              </button>
            ))}
          </div>
        )}
      </div>
      {message && <p className="form-success" role="status">{message}</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {rows.length === 0 ? (
        <p className="dash-empty">{words ? 'Nothing matches your search.' : `No ${plural} yet.`}</p>
      ) : (
        <div className="log-book">
          <table>
            <thead>
              <tr>
                {labels.map((label) => <th key={label}>{label}</th>)}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, limit).map((row) => (
                <tr key={row.id}>
                  {columns(row).map(([label, value]) => <td key={label}>{text(value)}</td>)}
                  <td className="log-actions">
                    <button type="button" aria-label={`View ${nameOf(row)}`} onClick={() => setOpen(row)}>View</button>
                    {extra && <button type="button" title={extra.hint} aria-label={`${extra.label} for ${nameOf(row)}`} onClick={() => run(extra.question(row), () => extra.run(row), extra.done(row))}>{extra.label}</button>}
                    <button type="button" className="is-danger" aria-label={`Delete ${nameOf(row)}`} onClick={() => remove(row)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ShowMore total={rows.length} shown={limit} onMore={() => setLimit(limit + PAGE)} />
      {open && <Details title={nameOf(open)} rows={details(open)} onClose={() => setOpen(null)} />}
    </DashboardLayout>
  )
}
