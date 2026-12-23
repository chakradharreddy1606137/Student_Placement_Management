import axiosInstance from './axiosInstance'

/** Form values (all strings) for a student record, or empty ones for a new student. */
export const toFormValues = (student) => ({
  name: student?.user?.name || '',
  college: student?.college || '',
  degree: student?.degree || '',
  branch: student?.branch || '',
  graduationYear: String(student?.graduationYear ?? ''),
  cgpa: String(student?.cgpa ?? ''),
  phone: student?.phone || '',
  resumeUrl: student?.resumeUrl || '',
  ...(student && { skillIds: (student.skills || []).map((s) => s.id), extraSkills: student.extraSkills || [] }),
})

/** Request body the backend expects. */
export const toProfileRequest = (values) => ({
  ...values,
  graduationYear: Number(values.graduationYear),
  cgpa: Number(values.cgpa),
})

/** Every skill of a student by name: the listed ones and the ones the student typed in. */
export const skillNames = (student) =>
  [...(student?.skills || []).map((s) => s.name), ...(student?.extraSkills || [])].sort((a, b) => a.localeCompare(b))

const MAX_EXTRA = 15
const SKILL_NAME = /^(?=.*\p{L})[\p{L}\p{M}\p{N} +#./&()-]{1,40}$/u

/**
 * Adds a typed skill to `values` (skillIds and extraSkills). A skill of the placement office's list is added as such,
 * so it counts for jobs. Throws an Error with a message for the student. The server checks the same rules.
 */
export const withSkill = (values, listed, typed) => {
  const name = typed.trim().replace(/\s+/g, ' ')
  const same = (other) => other.toLowerCase() === name.toLowerCase()
  if (!name) throw new Error('Type a skill first.')
  if (!SKILL_NAME.test(name)) throw new Error('Use up to 40 letters, numbers, spaces and + # . / & ( ) - in a skill.')
  const known = listed.find((s) => same(s.name))
  if (known ? values.skillIds.includes(known.id) : values.extraSkills.some(same)) throw new Error(`${known?.name || name} is already in your skills.`)
  if (known) return { ...values, skillIds: [...values.skillIds, known.id] }
  if (values.extraSkills.length >= MAX_EXTRA) throw new Error(`You can add up to ${MAX_EXTRA} skills of your own.`)
  return { ...values, extraSkills: [...values.extraSkills, name] }
}

/** Saves form values and returns the student as the server has it now. */
export const saveProfile = async (student, values) => {
  const { data } = await axiosInstance.put('/api/students/me', toProfileRequest(values), { params: { version: student.profileVersion } })
  return data
}
