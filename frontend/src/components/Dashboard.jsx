import { NavLink } from 'react-router-dom'
import { ControlHero } from './ControlScene'
import { HallHero } from './HallScene'
import students from '../assets/students.webp'
import Inside3D from './Inside3D'
import { HeroScene, SideTracks } from './StationScene'
import { logout } from '../utils/auth'
import { stageOf } from '../utils/placement'
import { PORTALS } from '../utils/portals'

const SCENES = { student: HeroScene, company: HallHero, admin: ControlHero }

/** The frame of every page after the login. `overview` gives the first page of a portal its larger picture. */
export function DashboardLayout({ role, title, subtitle, action, state, overview, children }) {
  const { name, links } = PORTALS[role]
  const Scene = SCENES[role]
  const photo = role === 'student' && overview
  return (
    <div className={`dash is-${role}${overview ? ' is-overview' : ''}${photo ? ' has-photo' : ''}`}>
      <header className="dash-bar">
        <span className="dash-brand">
          Platform {PORTALS[role].platform} <span>{name}</span>
        </span>
        <nav className="dash-nav" aria-label={`${name} pages`}>
          {links.map((link) => (
            <NavLink key={link.to} to={link.to}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <NavLink className="dash-security" to="/account/security">
          Security
        </NavLink>
        <button className="dash-logout" onClick={logout}>
          Log out
        </button>
      </header>

      <main>
        <div className="dash-scene">
          {photo ? (
            <img className="dash-photo" src={students} width="852" height="626" alt="Five students in black suits talk and smile with their papers in hand" />
          ) : (
            <Inside3D kind={role} title={125} flat={<Scene />} />
          )}
          <div className="dash-hero">
            <div>
              <h1>{title}</h1>
              <p>{subtitle}</p>
            </div>
            {action}
          </div>
        </div>
        <div className="track-area">
          {role === 'student' && <SideTracks />}
          <div className="dash-main">
            {state.demo && (
              <p className="dash-note" role="status">
                You are looking at sample data. Changes are saved only in this browser. To use a real account, log out and log in again.
              </p>
            )}
            {state.status === 'loading' && (
              <p className="dash-empty" role="status">
                Loading…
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

/** Upright bars for one measure over time. Every value is written above its bar. */
export function Columns({ title, items }) {
  const top = Math.max(1, ...items.map((i) => i.value))
  return (
    <figure className="dash-columns">
      <figcaption>{title}</figcaption>
      <ol>
        {items.map((item) => (
          <li key={item.key} title={`${item.label}: ${item.value}`}>
            <span className="dash-column-value">{item.value}</span>
            <span className="dash-column" style={{ height: `${(item.value / top) * 120}px` }} />
            <span className="dash-column-label">{item.label}</span>
          </li>
        ))}
      </ol>
    </figure>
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

/** Long lists start short, so 1,000 rows do not slow the page down. */
export function ShowMore({ total, shown, onMore }) {
  if (total <= shown) return null
  return (
    <button type="button" className="show-more" onClick={onMore}>
      Show more ({total - shown} left)
    </button>
  )
}
