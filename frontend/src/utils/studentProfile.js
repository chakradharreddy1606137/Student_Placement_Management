export const STUDENT_LINKS = [
  { to: '/student/dashboard', label: 'Dashboard' },
  { to: '/student/jobs', label: 'Jobs' },
  { to: '/student/applications', label: 'My applications' },
  { to: '/student/profile', label: 'Profile' },
]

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
  ...(student && { skillIds: (student.skills || []).map((s) => s.id) }),
})

/** Request body the backend expects. */
export const toProfileRequest = (values) => ({
  ...values,
  graduationYear: Number(values.graduationYear),
  cgpa: Number(values.cgpa),
})
