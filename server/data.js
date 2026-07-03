export const institutions = [
  {
    id: "cmr-engg",
    name: "CMR Engineering",
    type: "engineering",
    group: "CMR Group",
    domain: "cmrit.apnagurukul.in",
    theme: { primary: "#245E5B", accent: "#E8702A" },
    vocabulary: { learner: "Student", teacher: "Professor", unit: "Branch", feed: "Campus Feed" },
    stats: { students: 8400, faculty: 320, placement: 96, years: 25, feeDue: 3400000, warmJoin: 62 },
    programs: ["Computer Science", "AI & ML", "Electronics", "Mechanical", "Civil", "MBA"],
    enabledModules: ["feed", "attendance", "marks", "fees", "ai", "doubts", "publicSite", "alumni", "billing"]
  },
  {
    id: "cmr-pu",
    name: "CMR PU College",
    type: "pu",
    group: "CMR Group",
    domain: "pu.apnagurukul.in",
    theme: { primary: "#3D7DB5", accent: "#2E9E6B" },
    vocabulary: { learner: "Student", teacher: "Lecturer", unit: "Stream", feed: "PU Wall" },
    stats: { students: 1200, faculty: 64, placement: 0, years: 12, feeDue: 1180000, warmJoin: 62 },
    programs: ["PCMB", "PCMC", "CEBA", "SEBA", "HEPS"],
    enabledModules: ["feed", "attendance", "marks", "fees", "ai", "doubts", "warmJoin"]
  },
  {
    id: "jps-school",
    name: "JPS School",
    type: "school",
    group: "Jain Education Trust",
    domain: "jps.apnagurukul.in",
    theme: { primary: "#2E9E6B", accent: "#C99A2E" },
    vocabulary: { learner: "Student", teacher: "Teacher", unit: "Class", feed: "School Wall" },
    stats: { students: 2100, faculty: 110, placement: 0, years: 38, feeDue: 920000, warmJoin: 74 },
    programs: ["CBSE", "State Board", "ICSE"],
    enabledModules: ["feed", "attendance", "marks", "fees", "parents", "warmJoin"]
  }
];

export const identities = [
  {
    id: "AG-2021-CSE-0042",
    institutionId: "cmr-engg",
    name: "Pranav Reddy",
    roles: ["student"],
    avatar: "PR",
    course: "Computer Science",
    section: "CSE-A",
    year: "Final Year",
    usn: "1CR22CS042",
    origin: "Warm join from CMR PU",
    attendance: 82,
    marksAverage: 86,
    feeDue: 24000,
    status: "active",
    guardian: { name: "Narayana Reddy", phone: "+91 98•• ••42" },
    timeline: [
      { year: "2011", title: "Joined CMR School", type: "school" },
      { year: "2020", title: "Moved to CMR PU: PCMC", type: "warmJoin" },
      { year: "2022", title: "Admitted to CMR Engineering CSE", type: "admission" },
      { year: "2025", title: "Won AI project showcase", type: "achievement" }
    ],
    skills: ["React", "Robotics", "Public speaking"]
  },
  {
    id: "AG-2024-PU-PCMB-011",
    institutionId: "cmr-pu",
    name: "Diya Sharma",
    roles: ["student"],
    avatar: "DS",
    course: "PCMB",
    section: "II PU-A",
    year: "II PU",
    usn: "CMRPU-24-SCI-PCMB-011",
    origin: "New admission",
    attendance: 91,
    marksAverage: 89,
    feeDue: 0,
    status: "active",
    guardian: { name: "Amit Sharma", phone: "+91 98•• ••11" },
    timeline: [
      { year: "2024", title: "Admitted to PCMB", type: "admission" },
      { year: "2025", title: "Biology topper", type: "achievement" }
    ],
    skills: ["Biology", "Debate", "NEET prep"]
  },
  {
    id: "AG-FAC-201",
    institutionId: "cmr-engg",
    name: "Dr. Divya Nair",
    roles: ["faculty", "mentor"],
    avatar: "DN",
    course: "AI & ML",
    section: "CSE-A",
    year: "Faculty",
    usn: "CMR-FAC-201",
    origin: "Faculty",
    attendance: 100,
    marksAverage: 0,
    feeDue: 0,
    status: "active",
    guardian: null,
    timeline: [
      { year: "2018", title: "Joined as Assistant Professor", type: "faculty" },
      { year: "2024", title: "Published ML lab handbook", type: "knowledge" }
    ],
    skills: ["Machine Learning", "Mentorship", "Research"]
  }
];

export const feedPosts = [
  { id: "post-1", institutionId: "cmr-engg", author: "Placement Cell", role: "management", title: "TCS pre-placement talk", body: "Final-year CSE and ECE students should join the auditorium by 10 AM.", tag: "Placement", reactions: 184, comments: 36 },
  { id: "post-2", institutionId: "cmr-engg", author: "Dr. Divya Nair", role: "faculty", title: "ML notes uploaded", body: "Decision tree notes and solved examples are now available in Notes Vault.", tag: "Academics", reactions: 91, comments: 14 },
  { id: "post-3", institutionId: "cmr-pu", author: "PU Office", role: "management", title: "Board practical schedule", body: "II PU practical batches are published. Check your timetable tab.", tag: "Exam", reactions: 128, comments: 22 }
];

export const attendance = [
  { identityId: "AG-2021-CSE-0042", subject: "Machine Learning", present: 38, total: 44 },
  { identityId: "AG-2021-CSE-0042", subject: "DBMS", present: 34, total: 42 },
  { identityId: "AG-2024-PU-PCMB-011", subject: "Biology", present: 41, total: 44 },
  { identityId: "AG-2024-PU-PCMB-011", subject: "Physics", present: 39, total: 43 }
];

export const marks = [
  { identityId: "AG-2021-CSE-0042", subject: "Machine Learning", exam: "Internal 2", score: 42, max: 50 },
  { identityId: "AG-2021-CSE-0042", subject: "DBMS", exam: "Internal 2", score: 39, max: 50 },
  { identityId: "AG-2024-PU-PCMB-011", subject: "Biology", exam: "Preparatory", score: 88, max: 100 },
  { identityId: "AG-2024-PU-PCMB-011", subject: "Chemistry", exam: "Preparatory", score: 84, max: 100 }
];

export const fees = [
  { identityId: "AG-2021-CSE-0042", title: "Semester 7 balance", amount: 24000, dueDate: "2026-07-15", status: "pending" },
  { identityId: "AG-2024-PU-PCMB-011", title: "II PU annual fee", amount: 0, dueDate: "2026-06-10", status: "paid" }
];

export const doubts = [
  { id: "doubt-1", institutionId: "cmr-engg", askedBy: "Pranav Reddy", subject: "Machine Learning", question: "Why does entropy reduce after a decision-tree split?", status: "answered", answer: "A good split creates purer child nodes. Entropy measures impurity, so weighted entropy falls when classes separate.", answeredBy: "Dr. Divya Nair" },
  { id: "doubt-2", institutionId: "cmr-pu", askedBy: "Diya Sharma", subject: "Biology", question: "How do I remember the lac operon sequence?", status: "open", answer: "", answeredBy: "" }
];

export const notes = [
  { id: "note-1", institutionId: "cmr-engg", title: "Decision Trees and Entropy", subject: "Machine Learning", uploadedBy: "Dr. Divya Nair", chunks: 18 },
  { id: "note-2", institutionId: "cmr-pu", title: "Human Physiology Quick Revision", subject: "Biology", uploadedBy: "Ramesh Iyer", chunks: 12 }
];

export const liveClasses = [
  { id: "live-1", institutionId: "cmr-engg", title: "ML Lab: Model Evaluation", host: "Dr. Divya Nair", viewers: 128, status: "live" },
  { id: "live-2", institutionId: "cmr-pu", title: "NEET Biology Revision", host: "Ramesh Iyer", viewers: 84, status: "scheduled" }
];

export const billingPlans = [
  { name: "Core", price: 99, includes: "Feed, attendance, marks, timetable, fees, dashboard, USN search" },
  { name: "Pro", price: 147, includes: "Core + AI Study Buddy, doubts, notes, Time Capsule, alumni, white-label" },
  { name: "Group", price: null, includes: "Trust-wide deployment, warm-join bridge, cross-institution analytics" }
];

export const roles = [
  {
    id: "super-admin",
    label: "Super Admin",
    can: ["Create institutions", "Set institution type", "Manage platform", "See all tenants for support", "Audit access"],
    cannot: ["Touch student personal data without audit"]
  },
  {
    id: "management",
    label: "Management / Admin",
    can: ["Institution dashboard", "Manage classes", "Manage staff and students", "Notices and events", "View all institution data", "Exports"],
    cannot: ["Edit another institution's data"]
  },
  {
    id: "faculty",
    label: "Teacher / Professor",
    can: ["Own classes", "Attendance", "Notes", "Marks", "Announcements", "Doubts", "Live class"],
    cannot: ["See other teachers' classes", "Institution-wide admin"]
  },
  {
    id: "student",
    label: "Student",
    can: ["Create own profile", "Timetable", "Attendance view", "Marks view", "Notes", "Doubts", "Events", "Fees view"],
    cannot: ["Edit marks or attendance", "See others' private data"]
  },
  {
    id: "parent",
    label: "Parent",
    can: ["Child attendance", "Child marks", "Notices", "Fees", "Message teacher"],
    cannot: ["Anything beyond their child"]
  }
];

export const seedUsers = [
  {
    id: "user-super",
    name: "Apna Gurukul Support",
    email: "super@apnagurukul.test",
    password: "password123",
    memberships: [{ institutionId: "cmr-engg", role: "super-admin" }]
  },
  {
    id: "user-admin",
    name: "CMR Admin",
    email: "admin@cmr.test",
    password: "password123",
    memberships: [{ institutionId: "cmr-engg", role: "management" }]
  },
  {
    id: "user-teacher",
    name: "Dr. Divya Nair",
    email: "teacher@cmr.test",
    password: "password123",
    identityId: "AG-FAC-201",
    memberships: [{ institutionId: "cmr-engg", role: "faculty" }]
  },
  {
    id: "user-student",
    name: "Pranav Reddy",
    email: "student@cmr.test",
    password: "password123",
    identityId: "AG-2021-CSE-0042",
    memberships: [{ institutionId: "cmr-engg", role: "student" }]
  },
  {
    id: "user-parent",
    name: "Narayana Reddy",
    email: "parent@cmr.test",
    password: "password123",
    childIdentityIds: ["AG-2021-CSE-0042"],
    memberships: [{ institutionId: "cmr-engg", role: "parent" }]
  },
  {
    id: "user-mayur-parent",
    name: "Mayur",
    email: "mayur@gmail.com",
    password: "password123",
    memberships: [{ institutionId: "jps-school", role: "parent" }]
  }
];

export const allData = { institutions, identities, feedPosts, attendance, marks, fees, doubts, notes, liveClasses, billingPlans, roles, seedUsers };
