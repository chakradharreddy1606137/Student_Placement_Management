/** Skills as buttons that switch on and off. `locked` ones are always on. */
export default function SkillPicker({ legend, hint, skills, selected, locked, onToggle }) {
  return (
    <fieldset className="skill-picker">
      <legend>{legend}</legend>
      {hint && <p>{hint}</p>}
      <div className="skill-chips">
        {skills.map((skill) => {
          const isLocked = locked?.has(skill.id)
          return (
            <button
              key={skill.id}
              type="button"
              className="skill-chip"
              aria-pressed={isLocked || selected.has(skill.id)}
              disabled={isLocked}
              onClick={() => onToggle(skill.id)}
            >
              {skill.name}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
