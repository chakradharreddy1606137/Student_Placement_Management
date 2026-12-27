// The rest of the sample season: 800 students, 42 companies and the drives that are already over.
// Every name here is made up. The rows are worked out in memory with a fixed seed, so every visitor
// sees the same season, and nothing of it fills the browser's small storage.

export const COLLEGES = [
  'Neelakurinji Institute of Technology',
  'Vennelapuram Engineering College',
  'Suryatara College of Engineering',
  'Chandravanka Institute of Engineering',
]
export const BATCH = 2027

// How many students each branch has in the whole season, and how many of them are selected
const BRANCHES = [
  { branch: 'CSE', students: 180, selected: 150 },
  { branch: 'ECE', students: 130, selected: 104 },
  { branch: 'IT', students: 110, selected: 86 },
  { branch: 'EEE', students: 90, selected: 67 },
  { branch: 'Mechanical', students: 90, selected: 65 },
  { branch: 'Civil', students: 70, selected: 48 },
  { branch: 'Chemical', students: 50, selected: 35 },
  { branch: 'Architecture', students: 30, selected: 21, degree: 'B.Arch' },
  { branch: 'Chemistry', students: 25, selected: 17, degree: 'M.Sc' },
  { branch: 'Physics', students: 25, selected: 17, degree: 'M.Sc' },
]

const FIRST_NAMES = [
  'Aarav', 'Aditi', 'Akhil', 'Ananya', 'Anil', 'Bhavana', 'Chaitra', 'Deepak', 'Divya', 'Esha',
  'Farhan', 'Gayatri', 'Gautam', 'Hema', 'Ishaan', 'Jahnavi', 'Karthik', 'Kavya', 'Lakshmi', 'Manoj',
  'Meghana', 'Mohit', 'Naveen', 'Nikhil', 'Pallavi', 'Pranav', 'Rahul', 'Ramya', 'Rohan', 'Sahithi',
  'Sai', 'Sandeep', 'Shreya', 'Sneha', 'Sravan', 'Tanvi', 'Tarun', 'Varun', 'Vidya', 'Zoya',
]
const LAST_NAMES = [
  'Acharya', 'Bhandari', 'Bose', 'Chopra', 'Desai', 'Dutta', 'Ghosh', 'Gowda', 'Hegde', 'Kamath',
  'Kapoor', 'Krishnan', 'Malhotra', 'Murthy', 'Naik', 'Pawar', 'Prasad', 'Raju', 'Sinha', 'Tiwari',
]

// Each of these companies has held one drive that is over
const COMPANIES = [
  ['Mango Compass', 'Hyderabad', 'Maps for delivery riders'],
  ['Clove Harbour', 'Kochi', 'Software for ports'],
  ['Jasmine Ledger', 'Mumbai', 'Accounting software'],
  ['Turmeric Grid', 'Chennai', 'Power network software'],
  ['Monsoon Ladder', 'Pune', 'Weather data'],
  ['Peacock Relay', 'Bengaluru', 'Messaging software'],
  ['Lotus Anvil', 'Coimbatore', 'Machine parts'],
  ['Coconut Circuit', 'Kochi', 'Small electronic devices'],
  ['Sandal Signal', 'Mysuru', 'Railway signal software'],
  ['Tabla Stack', 'Hyderabad', 'Tools for developers'],
  ['Veena Vector', 'Chennai', 'Design software'],
  ['Rangoli Route', 'Jaipur', 'Travel planning'],
  ['Jamun Bridge', 'Nagpur', 'Bridge building'],
  ['Guava Metric', 'Pune', 'Reports for shops'],
  ['Papaya Pixel', 'Bengaluru', 'Photo software'],
  ['Cashew Crate', 'Mangaluru', 'Packing machines'],
  ['Tulsi Turbine', 'Vadodara', 'Wind power'],
  ['Marigold Mast', 'Visakhapatnam', 'Ship repair'],
  ['Mynah Motorworks', 'Chennai', 'Electric scooters'],
  ['Gecko Girder', 'Hyderabad', 'Steel buildings'],
  ['Bamboo Beam', 'Guwahati', 'Low-cost homes'],
  ['Brinjal Bolt', 'Rajkot', 'Tools and fasteners'],
  ['Chutney Charts', 'Bengaluru', 'Data dashboards'],
  ['Silk Sextant', 'Surat', 'Textile machines'],
  ['Teak Tunnel', 'Delhi', 'Metro tunnels'],
  ['Copper Conch', 'Visakhapatnam', 'Metal testing'],
  ['Basalt Bloom', 'Nashik', 'Fertiliser and soil'],
  ['Gulmohar Granite', 'Hyderabad', 'Stone and tiles'],
  ['River Rickshaw', 'Kolkata', 'Water transport'],
  ['Saffron Sundial', 'Ahmedabad', 'Solar panels'],
]

const SOFTWARE = ['CSE', 'IT', 'ECE', 'EEE']
const ROLES = [
  { title: 'Software Developer', branches: SOFTWARE, skills: ['Java', 'SQL'], salary: 1100000, minimumCgpa: 7, description: 'Build and test parts of the main product.' },
  { title: 'Graduate Engineer Trainee', branches: ['Mechanical', 'Civil', 'EEE', 'Chemical'], skills: [], salary: 650000, minimumCgpa: 6.5, description: 'One year of training on site, then a place in one of the teams.' },
  { title: 'Python Developer', branches: SOFTWARE, skills: ['Python'], salary: 950000, minimumCgpa: 7, description: 'Write the scripts and services behind the product.' },
  { title: 'Site Engineer', branches: ['Civil', 'Architecture'], skills: [], salary: 600000, minimumCgpa: 6.5, description: 'Plan and check the work at a building site.' },
  { title: 'Web Developer', branches: SOFTWARE, skills: ['JavaScript', 'React'], salary: 1000000, minimumCgpa: 7, description: 'Build the pages that customers use.' },
  { title: 'Lab Analyst', branches: ['Chemistry', 'Physics', 'Chemical'], skills: [], salary: 550000, minimumCgpa: 6.5, description: 'Test samples and write clear reports.' },
  { title: 'Support Engineer', branches: SOFTWARE, skills: ['Linux'], salary: 750000, minimumCgpa: 6.5, description: 'Keep the systems of customers running.' },
  { title: 'Production Engineer', branches: ['Mechanical', 'EEE'], skills: [], salary: 700000, minimumCgpa: 6.5, description: 'Keep the machines and the shift running well.' },
  { title: 'Test Engineer', branches: SOFTWARE, skills: ['Selenium'], salary: 800000, minimumCgpa: 6.5, description: 'Find problems before customers do.' },
  { title: 'Design Trainee', branches: ['Architecture', 'Civil', 'Mechanical'], skills: [], salary: 600000, minimumCgpa: 6.5, description: 'Turn ideas into drawings that can be built.' },
]
const EXTRA_SKILLS = ['Java', 'Python', 'SQL', 'JavaScript', 'Linux', 'C', 'C++', 'Networking', 'Power BI', 'Figma', 'AWS', 'Data Structures']

/** The same "random" numbers on every visit. */
const seeded = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const daysBefore = (date, days) => {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() - days)
  return d.toISOString().slice(0, 10)
}

/** Gmail does not allow "_" in an address, so a sample email never belongs to a real person. */
export const sampleEmail = (name, id) => `${name.toLowerCase().replaceAll(' ', '')}_${100 + ((id * 137) % 900)}@gmail.com`

/** Everything the small, editable sample does not hold. `first` is that small sample. */
export function buildSeason({ first, sampleSkills, dateIn }) {
  const random = seeded(2027)
  const pick = (list) => list[Math.floor(random() * list.length)]
  const named = (names) => sampleSkills.filter((s) => names.includes(s.name))
  const canApply = (student, job) => student.cgpa >= job.minimumCgpa

  const companies = COMPANIES.map(([companyName, location, description], i) => ({
    id: 101 + i,
    userId: 501 + i,
    user: { id: 501 + i, name: `${companyName} hiring team`, email: `jobs_${101 + i}@gmail.com` },
    companyName,
    location,
    website: 'https://example.com',
    description,
  }))

  // One drive for each of these companies, from about five months ago to six weeks ago
  const jobs = companies.map((company, i) => {
    const { title, description, salary, minimumCgpa, skills } = ROLES[i % ROLES.length]
    return {
      title,
      description,
      salary,
      minimumCgpa,
      skills: named(skills),
      id: 1001 + i,
      companyId: company.id,
      company,
      location: company.location,
      jobType: 'FULL_TIME',
      experienceRequired: 'Fresher',
      deadline: dateIn(-140 + Math.round((i * 95) / (companies.length - 1))),
    }
  })

  const today = dateIn(0)
  const softwareDrives = first.jobs.filter((j) => j.deadline < today)
  const drivesFor = (branch) => [
    ...jobs.filter((_, i) => ROLES[i % ROLES.length].branches.includes(branch)),
    ...(SOFTWARE.includes(branch) ? softwareDrives : []),
  ]
  const openJobs = first.jobs.filter((j) => j.deadline >= today)

  const names = FIRST_NAMES.flatMap((a) => LAST_NAMES.map((b) => [a, b]))
  for (let i = names.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[names[i], names[j]] = [names[j], names[i]]
  }
  // A few students share a first name, as in any college, so a search has something to narrow down
  LAST_NAMES.slice(0, 17).forEach((lastName, i) => (names[20 + i * 45] = ['Swathi', lastName]))

  const alreadySelected = new Set(first.applications.filter((a) => a.status === 'SELECTED').map((a) => a.studentId))
  const students = []
  const applications = []
  const apply = (student, job, status, appliedAt) =>
    applications.push({ id: 100001 + applications.length, studentId: student.id, student, jobId: job.id, job, status, appliedAt })

  for (const { branch, students: total, selected, degree = 'B.Tech' } of BRANCHES) {
    const known = first.students.filter((s) => s.branch === branch)
    const toSelect = selected - known.filter((s) => alreadySelected.has(s.id)).length
    const drives = drivesFor(branch)
    for (let n = 0; n < total - known.length; n++) {
      const offer = n < toSelect ? drives[(n * 5 + Math.floor(n / drives.length)) % drives.length] : null
      const cgpa = offer ? offer.minimumCgpa + random() * (9.6 - offer.minimumCgpa) : 6.5 + random() * 1.9
      const skillNames = [...(offer ? offer.skills.map((s) => s.name) : []), pick(EXTRA_SKILLS), pick(EXTRA_SKILLS)]
      const id = 1001 + students.length
      const [firstName, lastName] = names[students.length]
      const name = `${firstName} ${lastName}`
      const student = {
        id,
        userId: 9000 + id,
        user: { id: 9000 + id, name, email: sampleEmail(name, id) },
        college: COLLEGES[Math.floor(random() * COLLEGES.length)],
        degree,
        branch,
        graduationYear: BATCH,
        cgpa: Math.round(cgpa * 100) / 100,
        phone: `900000${id}`,
        resumeUrl: 'https://example.com/resume',
        skills: named(skillNames),
      }
      students.push(student)

      if (offer) apply(student, offer, 'SELECTED', `${daysBefore(offer.deadline, 1 + Math.floor(random() * 14))}T09:00:00`)
      const other = drives.find((j, i) => j !== offer && (i + n) % 3 === 0 && canApply(student, j))
      if (other) apply(student, other, n % 4 === 0 && !offer ? 'SHORTLISTED' : 'REJECTED', `${daysBefore(other.deadline, 1 + Math.floor(random() * 14))}T09:00:00`)
    }
  }

  applyToOpenJobs()
  return { students, companies, jobs, applications }

  /**
   * Fills every open job with 30 or more applicants. A student applies to one job at each company at most.
   * Students without an offer go first, to every company that takes their CGPA.
   * Students with an offer only try a few jobs that pay more.
   */
  function applyToOpenJobs() {
    const chance = seeded(78)
    const shuffled = (list) => list.map((item) => [chance(), item]).sort((a, b) => a[0] - b[0]).map(([, item]) => item)
    const all = [...first.applications, ...applications]
    const offers = new Map(all.filter((a) => a.status === 'SELECTED').map((a) => [a.studentId, a.job]))
    const asked = new Set(all.map((a) => `${a.studentId}-${a.job.companyId}`))
    const wanted = new Map(openJobs.map((j) => [j.id, 34 + Math.floor(chance() * 42)]))
    all.forEach((a) => wanted.has(a.jobId) && wanted.set(a.jobId, wanted.get(a.jobId) - 1))
    const hiring = [...new Set(openJobs.map((j) => j.companyId))]
    const fit = (student, job) => job.skills.filter((k) => student.skills.some((own) => own.id === k.id)).length

    const everyone = shuffled([...first.students.filter((s) => s.id !== 1), ...students])
    for (const student of [...everyone.filter((s) => !offers.has(s.id)), ...everyone.filter((s) => offers.has(s.id))]) {
      const offer = offers.get(student.id)
      let left = offer ? 6 : hiring.length
      for (const companyId of shuffled(hiring)) {
        if (!left || asked.has(`${student.id}-${companyId}`)) continue
        const [job] = openJobs
          .filter((j) => j.companyId === companyId && wanted.get(j.id) > 0 && canApply(student, j) && (!offer || j.salary > offer.salary))
          .sort((a, b) => wanted.get(b.id) + 12 * fit(student, b) - wanted.get(a.id) - 12 * fit(student, a))
        if (!job) continue
        const result = chance()
        apply(student, job, result < 0.72 ? 'PENDING' : result < 0.88 ? 'SHORTLISTED' : 'REJECTED',
          `${dateIn(-1 - Math.floor(chance() * 20))}T09:00:00`)
        wanted.set(job.id, wanted.get(job.id) - 1)
        left--
      }
    }
  }
}
