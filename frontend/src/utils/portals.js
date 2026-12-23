/** The three sides of the site. Each one has its own pages here, its own scene and its own colours in portals.css. */
export const PORTALS = {
  student: {
    name: 'Student',
    platform: 1,
    links: [
      { to: '/student/dashboard', label: 'Dashboard' },
      { to: '/student/jobs', label: 'Jobs' },
      { to: '/student/applications', label: 'My applications' },
      { to: '/student/profile', label: 'Profile' },
    ],
  },
  company: {
    name: 'Recruiter',
    platform: 2,
    links: [
      { to: '/company/dashboard', label: 'Dashboard' },
      { to: '/company/jobs', label: 'My jobs' },
      { to: '/company/applications', label: 'Applications' },
      { to: '/company/profile', label: 'Profile' },
    ],
  },
  admin: {
    name: 'Placement office',
    platform: 3,
    links: [
      { to: '/admin/dashboard', label: 'Dashboard' },
      { to: '/admin/students', label: 'Students' },
      { to: '/admin/companies', label: 'Companies' },
      { to: '/admin/jobs', label: 'Jobs' },
      { to: '/admin/applications', label: 'Applications' },
    ],
  },
}
