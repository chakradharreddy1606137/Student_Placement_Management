import { Link, NavLink } from 'react-router-dom'
import { HeroScene, SideTracks } from './StationScene'
import { logout } from '../utils/auth'
import { stageOf } from '../utils/placement'

export function DashboardLayout({ portal, title, subtitle, links, action, state, children }) {
  return (
    <div className="dash">
      <header className="dash-bar">
        <span className="dash-brand">
          Platform 1 <span>{portal}</span>
        </span>
        <nav className="dash-nav" aria-label={`${portal} pages`}>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <Link className="dash-security" to="/account/security">
          Security
        </Link>
        <button className="dash-logout" onClick={logout}>
          Log out
        </button>
      </header>

      <main>
        <div className="dash-scene">
          <HeroScene />
          <div className="dash-hero">
            <div>
              <h1>{title}</h1>
              <p>{subtitle}</p>
            </div>
            {action}
          </div>
        </div>
        <div className="track-area">
          <SideTracks />
          <div className="dash-main">
          {state.demo && (
            <p className="dash-note" role="status">
              You are looking at sample data. Changes are saved only in this browser. To use a real account, log out and log in again.
            </p>
          )}
          {state.status === 'loading' && (
            <p className="dash-empty" role="status">
              Loading your dashboard…
            </p>
          )}
          {state.status === 'error' && (
            <div className="dash-empty" role="alert">
              <p>{state.message}</p>
              <button onClick={state.retry}>Try again</button>
            </div>
          )}
          {state.status === 'ready' && children}
          </div>
        </div>
      </main>
    </div>
  )
}

export function Stats({ items }) {
  return (
    <dl className="dash-stats">
      {items.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
          <dd className="dash-hint">{item.hint}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Panel({ title, note, wide, children }) {
  return (
    <section className={wide ? 'dash-panel dash-wide' : 'dash-panel'}>
      <h2>{title}</h2>
      {note && <p className="dash-hint">{note}</p>}
      {children}
    </section>
  )
}

/** Horizontal bars. Every bar has its label and value in text, so nothing depends on colour or hover. */
export function Bars({ items, max, format = String, empty }) {
  if (items.length === 0) return <p className="dash-empty">{empty}</p>
  const top = max ?? Math.max(1, ...items.map((i) => i.value))
  return (
    <ul className="dash-bars">
      {items.map((item) => (
        <li key={item.label} title={item.detail || `${item.label}: ${format(item.value)}`}>
          <span className="dash-bar-label">{item.label}</span>
          <span className="dash-track">
            {item.value > 0 && <span className="dash-fill" style={{ width: `${(item.value / top) * 100}%` }} />}
          </span>
          <span className="dash-bar-value">{format(item.value)}</span>
        </li>
      ))}
    </ul>
  )
}

export function StageBadge({ application }) {
  const stage = stageOf(application)
  return <span className={`dash-badge is-${stage.key.toLowerCase()}`}>{stage.label}</span>
}

export function Rows({ items, empty }) {
  if (items.length === 0) return <p className="dash-empty">{empty}</p>
  return (
    <ul className="dash-rows">
      {items.map((item) => (
        <li key={item.id}>
          <div>
            <strong>{item.title}</strong>
            <span>{item.meta}</span>
          </div>
          {item.side}
        </li>
      ))}
    </ul>
  )
}
