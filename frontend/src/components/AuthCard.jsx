import StationScene from './StationScene'

/** Centred card used by sign-up, password reset and similar pages. */
export default function AuthCard({ title, intro, wide, children }) {
  return (
    <div className="page-container">
      <StationScene platform={1} />
      <div className="center-card" style={{ maxWidth: wide ? '760px' : '460px', width: '100%' }}>
        <h1>{title}</h1>
        {intro && <p>{intro}</p>}
        {children}
      </div>
    </div>
  )
}
