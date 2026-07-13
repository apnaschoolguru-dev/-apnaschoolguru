import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Bell,
  BookOpen,
  Bot,
  Building2,
  CalendarDays,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Megaphone,
  Network,
  PlayCircle,
  Search,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
  WalletCards
} from "lucide-react";
import { loadConfig, loadDashboard, loadLearning, loadMe, loadProfile, loadPublicSite, loadPublicWebsiteProfiles, loadWebsiteProfiles, login, register, saveWebsiteProfile, searchAll } from "./lib/api";
import "./styles.css";

const nav = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["student", "faculty", "management", "super-admin", "parent"] },
  { id: "search", label: "Universal Search", icon: Search, roles: ["management", "super-admin", "faculty"] },
  { id: "profile", label: "Academic ID", icon: GraduationCap, roles: ["student", "faculty", "management", "super-admin", "parent"] },
  { id: "learning", label: "AI & Doubts", icon: Bot, roles: ["student", "faculty"] },
  { id: "academics", label: "Academics", icon: BookOpen, roles: ["student", "faculty", "management", "parent"] },
  { id: "fees", label: "Fees", icon: CreditCard, roles: ["student", "management", "parent"] },
  { id: "live", label: "Live Class", icon: PlayCircle, roles: ["student", "faculty"] },
  { id: "public", label: "Public Website", icon: Building2, roles: ["management", "super-admin"] },
  { id: "growth", label: "GTM & Billing", icon: WalletCards, roles: ["management", "super-admin"] },
  { id: "permissions", label: "Permissions", icon: ShieldCheck, roles: ["student", "faculty", "management", "super-admin", "parent"] }
];

const roleModules = {
  "super-admin": [
    { id: "create-institutions", label: "Create Institutions", icon: Building2, status: "Allowed", description: "Add a new school, PU college, degree college, or trust campus.", reads: ["Institution"], writes: ["Institution"], actions: ["Create institution", "Assign trust/group", "Enable modules"] },
    { id: "set-type", label: "Set Type", icon: Network, status: "Allowed", description: "Configure school, PU, engineering, degree, or group-level setup.", reads: ["Institution"], writes: ["Institution"], actions: ["Set institution type", "Configure vocabulary", "Apply phase modules"] },
    { id: "platform", label: "Manage Platform", icon: ShieldCheck, status: "Allowed", description: "Control platform-wide settings, tenant status, modules, and rollout health.", reads: ["Institution", "Membership"], writes: ["Platform settings"], actions: ["Manage tenants", "Review health", "Control module availability"] },
    { id: "support-view", label: "Support View", icon: Users, status: "Allowed", description: "See all tenants for support and operational troubleshooting.", reads: ["Institution", "Membership"], writes: ["Support notes"], actions: ["Open tenant", "Log support reason", "Escalate issue"] },
    { id: "student-data-audit", label: "Student Data Audit", icon: LockKeyhole, status: "Restricted", description: "Student personal data requires an audited support reason before access.", reads: ["Audit log"], writes: ["Audit entry"], actions: ["Request audited access", "Review access log", "Close support case"] }
  ],
  management: [
    { id: "website-generator", label: "Website Generator", icon: Sparkles, status: "Create", description: "Build and publish your institution website with public/private visibility controls.", reads: ["Institution", "Public website profile"], writes: ["Website profile"], actions: ["Edit details", "Set visibility", "Publish website"] },
    { id: "institution-profile", label: "Institution Profile", icon: Building2, status: "Editable", description: "Name, type, logo, address, accreditation status, and campus photo.", reads: ["Institution"], writes: ["Institution"], actions: ["Edit profile", "Update accreditation", "Upload campus photo"] },
    { id: "institution-dashboard", label: "Institution Dashboard", icon: LayoutDashboard, status: "Live", description: "Live counts for students, teachers, classes/branches, active users, and attendance overview.", reads: ["Institution", "Membership", "Attendance"], writes: [], actions: ["View counts", "Review engagement", "Open attendance overview"] },
    { id: "people-management", label: "People Management", icon: Users, status: "Editable", description: "List, add, edit students and teachers, assign classes/branches, and bulk import CSV.", reads: ["Person", "Membership"], writes: ["Person", "Membership"], actions: ["Add student", "Add teacher", "Bulk import CSV", "Assign class/branch"] },
    { id: "notices", label: "Notices & Circulars", icon: Megaphone, status: "Publish", description: "Create notices, target whole institution/class/branch, and publish.", reads: ["Notice", "Membership"], writes: ["Notice"], actions: ["Create notice", "Choose target", "Publish circular"] },
    { id: "events", label: "Events", icon: CalendarDays, status: "Editable", description: "Create and manage the events calendar.", reads: ["Event"], writes: ["Event"], actions: ["Create event", "Update calendar", "Notify audience"] },
    { id: "feedback", label: "Feedback", icon: Bot, status: "Inbox", description: "Inbox for feedback and complaints; mark resolved and respond.", reads: ["Feedback"], writes: ["Feedback response"], actions: ["Open inbox", "Mark resolved", "Respond"] },
    { id: "admissions", label: "Admissions", icon: UserPlus, status: "CRM", description: "Capture and track admission enquiry status.", reads: ["Enquiry"], writes: ["Enquiry"], actions: ["Add enquiry", "Update status", "Assign follow-up"] },
    { id: "fee-overview", label: "Fee Overview", icon: CreditCard, status: "Read-only", description: "Paid/pending fee summary, synced or manually entered.", reads: ["FeeRecord"], writes: [], actions: ["View paid summary", "View pending summary", "Export fee list"] },
    { id: "reports", label: "Reports / Exports", icon: WalletCards, status: "Export", description: "Basic CSV/PDF exports. Accreditation packs come later.", reads: ["Institution", "Membership", "Attendance", "FeeRecord"], writes: ["Export file"], actions: ["Export CSV", "Export PDF", "Prepare basic report"] }
  ],
  faculty: [
    { id: "teacher-profile", label: "Profile", icon: GraduationCap, status: "Editable", description: "Name, qualification, department, subjects, and experience.", reads: ["Person", "Membership"], writes: ["Profile fields"], actions: ["Edit qualification", "Update subjects", "Update experience"] },
    { id: "my-classes", label: "My Classes", icon: Users, status: "Own classes", description: "Assigned classes, sections, and subjects.", reads: ["Membership", "Subject"], writes: [], actions: ["View classes", "Open section", "Filter by subject"] },
    { id: "class-students", label: "Student List", icon: Users, status: "Own classes", description: "Student list per class with basic info and photo.", reads: ["Membership"], writes: [], actions: ["Open roster", "Search student", "View basic profile"] },
    { id: "take-attendance", label: "Attendance", icon: CalendarDays, status: "Fast flow", description: "Take, mark, and edit attendance per class per day.", reads: ["Membership", "Timetable"], writes: ["Attendance"], actions: ["Take attendance", "Edit attendance", "Save today's class"] },
    { id: "materials", label: "Notes / Material", icon: BookOpen, status: "Share", description: "Upload and share study material by subject.", reads: ["Subject"], writes: ["Material"], actions: ["Upload notes", "Share material", "Choose subject"] },
    { id: "grades", label: "Marks / Grades", icon: WalletCards, status: "Editable", description: "Enter and view scores per exam per student.", reads: ["Membership"], writes: ["Mark"], actions: ["Enter marks", "View grade sheet", "Publish scores"] },
    { id: "announcements", label: "Announcements", icon: Megaphone, status: "Class scope", description: "Post announcements to own class.", reads: ["Membership"], writes: ["Notice"], actions: ["Post announcement", "Select class", "Publish"] },
    { id: "assignments", label: "Assignments", icon: BookOpen, status: "Phase 2", description: "Create assignments, set due date, and view submissions.", reads: ["Assignment"], writes: ["Assignment"], actions: ["Create assignment", "Set due date", "View submissions"] },
    { id: "teacher-timetable", label: "Timetable", icon: CalendarDays, status: "View", description: "View own teaching schedule.", reads: ["Timetable"], writes: [], actions: ["View schedule", "Filter day", "Open class"] },
    { id: "doubts-live", label: "Doubts / Go Live", icon: PlayCircle, status: "Phase 2", description: "Answer doubts and start live class engagement.", reads: ["Doubt"], writes: ["Doubt response", "Live session"], actions: ["Answer doubt", "Go live", "Close session"] }
  ],
  student: [
    { id: "student-profile", label: "Profile", icon: GraduationCap, status: "Editable", description: "Name, class/branch/sem, Roll/USN, photo, and ID proof upload.", reads: ["Own Membership"], writes: ["Profile fields"], actions: ["Edit profile", "Upload photo", "Upload ID proof"] },
    { id: "student-timetable", label: "Timetable", icon: CalendarDays, status: "View", description: "View my schedule.", reads: ["Timetable"], writes: [], actions: ["View schedule", "Filter day", "Open subject"] },
    { id: "student-attendance", label: "Attendance", icon: CalendarDays, status: "View", description: "View my attendance and percentage.", reads: ["Attendance"], writes: [], actions: ["View subject %", "Review shortage", "Download attendance"] },
    { id: "student-marks", label: "Marks / Report", icon: BookOpen, status: "View", description: "View my grades and report card.", reads: ["Mark"], writes: [], actions: ["View grades", "Open report card", "Download report"] },
    { id: "student-material", label: "Notes / Material", icon: BookOpen, status: "Download", description: "Download study material by subject.", reads: ["Material"], writes: [], actions: ["Browse notes", "Download material", "Filter subject"] },
    { id: "student-assignments", label: "Assignments", icon: WalletCards, status: "Phase 2", description: "View and submit assignments.", reads: ["Assignment"], writes: ["Assignment submission"], actions: ["View assignment", "Submit work", "Track status"] },
    { id: "student-notices", label: "Notices & Events", icon: Megaphone, status: "Relevant", description: "See notices and events relevant to me.", reads: ["Notice", "Event"], writes: [], actions: ["Read notice", "Open event", "Save reminder"] },
    { id: "student-fees", label: "Fees", icon: CreditCard, status: "Read-only", description: "View my fee status.", reads: ["FeeRecord"], writes: [], actions: ["View dues", "View paid items", "Download receipt"] },
    { id: "student-doubts-live", label: "Doubts / Live", icon: PlayCircle, status: "Phase 2", description: "Ask a doubt and join live classes.", reads: ["Doubt", "Live session"], writes: ["Doubt"], actions: ["Ask doubt", "Join live", "View answer"] },
    { id: "time-capsule", label: "Time Capsule", icon: Network, status: "Phase 3", description: "Lifelong profile carried forward through memberships.", reads: ["Person", "Membership"], writes: ["Lifelong milestones"], actions: ["View timeline", "Add milestone", "Carry forward identity"] }
  ],
  parent: [
    { id: "child-attendance", label: "Child Attendance", icon: CalendarDays, status: "School", description: "View attendance for linked children.", reads: ["Child Attendance"], writes: [], actions: ["View attendance", "Check shortage", "Download summary"] },
    { id: "child-marks", label: "Child Marks", icon: BookOpen, status: "School", description: "Review marks and academic progress for linked children.", reads: ["Child Mark"], writes: [], actions: ["View marks", "Open report", "Compare exams"] },
    { id: "parent-notices", label: "Notices", icon: Megaphone, status: "Relevant", description: "Read school notices relevant to the linked child.", reads: ["Notice"], writes: [], actions: ["Read notice", "Acknowledge", "Save reminder"] },
    { id: "parent-fees", label: "Fees", icon: CreditCard, status: "View", description: "View linked child fee status and reminders.", reads: ["FeeRecord"], writes: [], actions: ["View dues", "View paid items", "Download receipt"] },
    { id: "message-teacher", label: "Message Teacher", icon: Users, status: "School", description: "Message the linked child's teacher.", reads: ["Teacher Membership"], writes: ["Message"], actions: ["Choose teacher", "Write message", "Send"] }
  ]
};

const formatMoney = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value || 0);

function initialsFor(name) {
  return String(name || "User")
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "U";
}

function createAccountProfile(user, activeRole, institution) {
  const roleLabel = activeRole ? activeRole.replace("-", " ") : "user";
  const institutionName = institution?.name || user.memberships?.[0]?.institutionId || "Apna Gurukul";

  return {
    identity: {
      id: user.identityId || user.id,
      institutionId: institution?.id || user.memberships?.[0]?.institutionId,
      name: user.name,
      roles: [activeRole || user.memberships?.[0]?.role || "user"],
      avatar: initialsFor(user.name),
      course: institutionName,
      section: roleLabel,
      year: "Account",
      usn: user.email,
      origin: "Logged-in account",
      attendance: 0,
      marksAverage: 0,
      feeDue: 0,
      status: "active",
      guardian: null,
      timeline: [
        { year: "Now", title: `${user.name} is signed in as ${roleLabel}`, type: "account" },
        { year: "Role", title: `${institutionName} / ${roleLabel}`, type: "membership" }
      ],
      skills: []
    },
    attendance: [],
    marks: [],
    fees: [],
    doubts: [],
    isAccountFallback: true
  };
}

function App() {
  const [config, setConfig] = useState(null);
  const [institutionId, setInstitutionId] = useState("cmr-engg");
  const [role, setRole] = useState("management");
  const [view, setView] = useState("dashboard");
  const [session, setSession] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [authError, setAuthError] = useState("");
  const [dashboard, setDashboard] = useState(null);
  const [learning, setLearning] = useState(null);
  const [publicSite, setPublicSite] = useState(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [profile, setProfile] = useState(null);
  const [publicWebsiteProfiles, setPublicWebsiteProfiles] = useState([]);
  const [websiteProfiles, setWebsiteProfiles] = useState([]);
  const [selectedPublicWebsite, setSelectedPublicWebsite] = useState(null);

  useEffect(() => {
    loadPublicWebsiteProfiles().then((data) => setPublicWebsiteProfiles(data.profiles || [])).catch(() => setPublicWebsiteProfiles([]));
    loadConfig().then(async (data) => {
      setConfig(data);
      const token = localStorage.getItem("ag_token");
      if (!token) return;
      try {
        const me = await loadMe(token);
        applySession(me.user, token);
      } catch {
        localStorage.removeItem("ag_token");
      }
    });
  }, []);

  useEffect(() => {
    loadDashboard(institutionId).then(setDashboard);
    loadLearning(institutionId).then(setLearning);
    loadPublicSite(institutionId).then(setPublicSite).catch(() => setPublicSite(null));
    searchAll("", institutionId).then((data) => setResults(data.results));
  }, [institutionId]);

  useEffect(() => {
    if (!session?.token) {
      setWebsiteProfiles([]);
      return;
    }
    loadWebsiteProfiles(session.token).then((data) => setWebsiteProfiles(data.profiles || [])).catch(() => setWebsiteProfiles([]));
  }, [session]);

  const institution = dashboard?.institution || config?.institutions?.find((item) => item.id === institutionId);
  const roleNav = roleModules[role] || [];
  const availableNav = [
    ...nav.filter((item) => item.id === "dashboard").filter((item) => item.roles.includes(role)),
    ...roleNav.map((item) => ({ ...item, id: `module:${item.id}` })),
    ...nav.filter((item) => item.id === "permissions").filter((item) => item.roles.includes(role))
  ];
  const roleMeta = config?.roles?.find((item) => item.id === role);
  const themeStyle = useMemo(
    () => ({
      "--primary": institution?.theme?.primary || "#245E5B",
      "--accent": institution?.theme?.accent || "#E8702A"
    }),
    [institution]
  );

  useEffect(() => {
    if (!session) {
      setProfile(null);
      return;
    }

    let ignore = false;
    const accountProfile = () => createAccountProfile(session.user, role, institution);

    async function loadSignedInProfile() {
      if (!session.user.identityId) {
        setProfile(accountProfile());
        return;
      }

      try {
        const data = await loadProfile(session.user.identityId);
        if (ignore) return;
        const isLoggedInUsersIdentity = data.identity.name === session.user.name;
        setProfile(isLoggedInUsersIdentity ? data : accountProfile());
      } catch {
        if (!ignore) setProfile(accountProfile());
      }
    }

    loadSignedInProfile();
    return () => {
      ignore = true;
    };
  }, [session, role, institution]);

  async function runSearch(nextQuery = query) {
    setQuery(nextQuery);
    const data = await searchAll(nextQuery, institutionId);
    setResults(data.results);
    setView("search");
  }

  async function openProfile(id) {
    const data = await loadProfile(id);
    setProfile(data);
    setView("profile");
  }

  function applySession(user, token) {
    const membership = user.memberships?.[0] || { institutionId: "cmr-engg", role: "student" };
    localStorage.setItem("ag_token", token);
    setSession({ token, user });
    setInstitutionId(membership.institutionId);
    setRole(membership.role);
    setView("dashboard");
  }

  async function handleAuth(payload) {
    setAuthError("");
    try {
      const result = authMode === "login" ? await login(payload.email, payload.password) : await register(payload);
      applySession(result.user, result.token);
    } catch (error) {
      setAuthError(error.response?.data?.message || "Authentication failed");
    }
  }

  async function handleWebsiteSave(payload) {
    if (!session?.token) return;
    const result = await saveWebsiteProfile(payload, session.token);
    setWebsiteProfiles((current) => {
      const next = current.filter((item) => item.id !== result.profile.id && item.institutionId !== result.profile.institutionId);
      return [result.profile, ...next];
    });
    const publicData = await loadPublicWebsiteProfiles();
    setPublicWebsiteProfiles(publicData.profiles || []);
  }

  function signOut() {
    localStorage.removeItem("ag_token");
    setSession(null);
    setView("dashboard");
    setAuthMode("login");
  }

  if (!config) {
    return <div className="boot">Loading Apna Gurukul...</div>;
  }

  if (!session) {
    if (selectedPublicWebsite) {
      return <GeneratedPublicWebsite profile={selectedPublicWebsite} onBack={() => setSelectedPublicWebsite(null)} />;
    }
    return <AuthPage config={config} publicWebsiteProfiles={publicWebsiteProfiles} onOpenWebsite={setSelectedPublicWebsite} mode={authMode} setMode={setAuthMode} onSubmit={handleAuth} error={authError} />;
  }

  if (!dashboard) {
    return <div className="boot">Loading Apna Gurukul...</div>;
  }

  return (
    <main className="app" style={themeStyle}>
      <aside className="sidebar">
        <div className="brand">
          <span>AG</span>
          <div>
            <strong>Apna Gurukul</strong>
            <small>One app for all</small>
          </div>
        </div>
        <div className="control">
          <label>Institution</label>
          <select value={institutionId} onChange={(event) => {
            const membership = session.user.memberships.find((item) => item.institutionId === event.target.value) || session.user.memberships[0];
            setInstitutionId(membership.institutionId);
            setRole(membership.role);
            setView("dashboard");
          }}>
            {config.institutions
              .filter((item) => role === "super-admin" || session.user.memberships.some((membership) => membership.institutionId === item.id))
              .map((item) => (
              <option value={item.id} key={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
        <div className="role-grid">
          {session.user.memberships.map((membership) => {
            const item = config.roles.find((roleItem) => roleItem.id === membership.role);
            return (
            <button className={role === membership.role && institutionId === membership.institutionId ? "active" : ""} onClick={() => {
              setInstitutionId(membership.institutionId);
              setRole(membership.role);
              setView("dashboard");
            }} key={`${membership.institutionId}-${membership.role}`}>
              {item?.label || membership.role}
            </button>
          );})}
        </div>
        <div className="signed-user">
          <span className="avatar">{initialsFor(session.user.name)}</span>
          <div>
            <strong>{session.user.name}</strong>
            <small>{roleMeta?.label}</small>
          </div>
        </div>
        <nav>
          {availableNav.map((item) => {
            const Icon = item.icon;
            return (
              <button className={view === item.id ? "active" : ""} onClick={() => setView(item.id)} key={item.id}>
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>
        <button className="signout" onClick={signOut}><LogOut size={17} /> Sign out</button>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p>{institution?.group} / {institution?.type}</p>
            <h1>{institution?.name}</h1>
          </div>
          <div className="global-search">
            <Search size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => event.key === "Enter" && runSearch()} placeholder="Search student, USN, branch, faculty..." />
            <button onClick={() => runSearch()}>Search</button>
          </div>
          <button className="icon-button" aria-label="Notifications"><Bell size={19} /></button>
        </header>

        {view === "dashboard" && <Dashboard dashboard={dashboard} profile={profile} user={session.user} institution={institution} role={role} roleMeta={roleMeta} />}
        {view === "search" && <SearchView results={results} query={query} onOpenProfile={openProfile} />}
        {view === "profile" && <ProfileView profile={profile} />}
        {view === "module:website-generator" && (
          <WebsiteGeneratorView
            institution={institution}
            profiles={websiteProfiles}
            onSave={handleWebsiteSave}
          />
        )}
        {view.startsWith("module:") && view !== "module:website-generator" && <ModuleView module={roleNav.find((item) => `module:${item.id}` === view)} profile={profile} dashboard={dashboard} learning={learning} user={session.user} institution={institution} role={role} />}
        {view === "learning" && <LearningView learning={learning} />}
        {view === "academics" && <AcademicsView profile={profile} dashboard={dashboard} user={session.user} institution={institution} roleMeta={roleMeta} />}
        {view === "fees" && <FeesView profile={profile} user={session.user} />}
        {view === "live" && <LiveView learning={learning} />}
        {view === "public" && <PublicSiteView publicSite={publicSite} />}
        {view === "growth" && <GrowthView dashboard={dashboard} />}
        {view === "permissions" && <PermissionsView roles={config.roles} currentRole={role} user={session.user} institution={institution} />}
      </section>
    </main>
  );
}

function AuthPage({ config, publicWebsiteProfiles = [], onOpenWebsite, mode, setMode, onSubmit, error }) {
  const [form, setForm] = useState({
    name: "",
    email: "admin@cmr.test",
    password: "password123",
    role: "management",
    institutionId: "cmr-engg"
  });
  const [activeRole, setActiveRole] = useState("student");
  const isRegister = mode === "register";
  const demoUsers = [
    ["Super Admin", "super@apnagurukul.test"],
    ["Management", "admin@cmr.test"],
    ["Teacher", "teacher@cmr.test"],
    ["Student", "student@cmr.test"],
    ["Parent", "parent@cmr.test"]
  ];
  const roles = {
    student: {
      title: "A campus in every pocket.",
      copy: "Students and parents get timetable, attendance, marks, AI help, events, and the same lifelong identity as they move through the group.",
      initials: "AR",
      name: "Ananya Rao",
      meta: "Class 10 / CBSE / AG-2016-08421",
      stats: [["94%", "Attendance"], ["A1", "Last Term"], ["3", "Events"]]
    },
    teacher: {
      title: "Less admin. More teaching.",
      copy: "Teachers mark attendance in seconds, publish notes, answer doubts, and see a learner's full journey instead of only this year's slice.",
      initials: "SK",
      name: "Suresh Kumar",
      meta: "Mathematics / Class 9 and 10",
      stats: [["4", "Classes"], ["142", "Students"], ["2m", "Attendance"]]
    },
    mgmt: {
      title: "Your whole group, one glance.",
      copy: "Principals and trustees see group-level movement, engagement, attendance, retention, and campus health without spreadsheet stitching.",
      initials: "RT",
      name: "Rainbow Education Trust",
      meta: "6 institutions / Group view",
      stats: [["6", "Campuses"], ["11.2k", "Students"], ["96%", "Retention"]]
    }
  };

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  useEffect(() => {
    const revealItems = document.querySelectorAll(".landing .rv");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("on");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealItems.forEach((item) => observer.observe(item));
    const onScroll = () => document.querySelector(".landing-nav")?.classList.toggle("scrolled", window.scrollY > 30);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <main className="landing auth-shell">
      <nav className="landing-nav">
        <a className="landing-logo" href="#top"><span>AG</span><b>Apna Gurukul<small>by Zerobees Technologies</small></b></a>
        <div className="landing-links">
          <a href="#why">Why</a>
          <a href="#journey">Journey</a>
          <a href="#features">Features</a>
          <a href="#roles">Roles</a>
          <a href="#login">Login</a>
          <a className="nav-demo" href="#login"><Sparkles size={15} /> Book a Demo</a>
        </div>
      </nav>

      <header className="landing-hero" id="top">
        <section className="landing-wrap hero-grid">
          <div className="hero-copy rv on">
            <span className="pill"><span /> White-label identity and engagement layer</span>
            <h1>One Identity. Every Institution. <em>Forever.</em></h1>
            <p className="tagline">Once a student, always a student.</p>
            <p className="lead">Apna Gurukul gives every learner one permanent academic identity across schools, PU colleges, degree colleges, universities, and alumni networks, without replacing your ERP.</p>
            <div className="hero-actions">
              <a className="landing-btn primary" href="#login">Open Demo</a>
              <a className="landing-btn ghost" href="#features">Explore Platform</a>
            </div>
            <div className="hero-trust">
              <span><ShieldCheck size={17} /> Multi-tenant secure</span>
              <span><Network size={17} /> ERP-friendly</span>
              <span><Sparkles size={17} /> AI-ready</span>
            </div>
          </div>
          <div className="hero-visual rv d1 on" aria-hidden="true">
            <div className="identity-card card-main">
              <div className="card-band" />
              <div className="card-avatar">AR</div>
              <div className="card-body">
                <b>Ananya Rao</b>
                <span>AG-2016-08421</span>
                <div className="mini-journey"><i /><i /><i /><i className="future" /><i className="future" /></div>
                <small>School / PU / Degree / University / Alumni</small>
              </div>
            </div>
            <div className="identity-card card-back">
              <div className="card-band teal" />
              <div className="card-avatar">SK</div>
              <div className="card-body">
                <b>Same person. New role.</b>
                <span>Student to Teacher</span>
                <div className="mini-journey"><i /><i /><i /><i /></div>
                <small>Identity never resets</small>
              </div>
            </div>
            <div className="hero-chip chip-a"><GraduationCap size={18} /> Permanent ID</div>
            <div className="hero-chip chip-b"><Bot size={18} /> AI Study Buddy</div>
            <div className="hero-chip chip-c"><Building2 size={18} /> Group view</div>
          </div>
        </section>
      </header>

      <div className="trust-strip">
        <span>Built for education groups like</span>
        <b>Multi-campus Trusts</b><b>K-12 Groups</b><b>PU Colleges</b><b>Engineering Institutes</b><b>Universities</b>
      </div>

      {publicWebsiteProfiles.length > 0 && (
        <section className="landing-section public-directory">
          <div className="landing-wrap">
            <div className="public-directory-header rv">
              <div className="public-design-copy">
                <h2>Public websites for every campus, powered by Apna Gurukul</h2>
                <p className="public-design-sub">Give each institution a branded online presence with admissions, achievements, staff, results, and live campus updates connected to the same education platform.</p>
              </div>
              <button
                className="public-explore-all"
                type="button"
                onClick={() => document.querySelector(".website-card-grid")?.scrollIntoView({ behavior: "smooth", block: "start" })}
              >
                Explore all
              </button>
            </div>
            <div className="website-card-grid">
              {publicWebsiteProfiles.map((profile) => <WebsiteFlipCard profile={profile} onOpen={onOpenWebsite} key={profile.id} />)}
            </div>
          </div>
        </section>
      )}

      <section className="landing-section problem" id="why">
        <div className="landing-wrap">
          <span className="kicker rv">The problem</span>
          <h2 className="landing-h2 rv">Every transfer erases a student. Every campus is an island.</h2>
          <p className="landing-sub rv">ERPs manage fees and records. Nobody manages the relationship across the whole education group.</p>
          <div className="problem-grid">
            {[
              ["01", "Identity resets every move", "A student moving from your school to your own PU college gets a new ID, a new file, and a blank history."],
              ["02", "Zero group-level visibility", "Trust leadership cannot see movement, engagement, risk, or performance across campuses in one place."],
              ["03", "Alumni walk away forever", "Graduation ends the connection instead of starting a lifelong network under your own brand."]
            ].map(([num, title, copy], index) => (
              <article className={`bright-card rv d${index}`} key={title}>
                <strong>{num}</strong>
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
          <div className="bridge rv">
            <h3>Apna Gurukul is the missing layer: <em>identity + engagement</em>, group-wide.</h3>
            <p>It sits on top of what you already run and connects every learner, parent, teacher, campus, and alum into one living network.</p>
          </div>
        </div>
      </section>

      <section className="landing-section journey-section" id="journey">
        <div className="landing-wrap center">
          <span className="kicker rv">The core idea</span>
          <h2 className="landing-h2 journey-title rv">One <em>permanentId.</em> Issued once. Kept for life.</h2>
          <p className="landing-sub rv">Every learner gets an immutable identity at first enrolment. It survives grade changes, stream changes, campus transfers, and even role changes.</p>
          <div className="journey-line rv">
            {[
              { label: "School", copy: "Identity issued at first enrolment", Icon: Building2 },
              { label: "PU College", copy: "Warm join - full history follows", Icon: BookOpen },
              { label: "Degree", copy: "Same profile, new campus", Icon: GraduationCap },
              { label: "University", copy: "Continuous academic graph", Icon: LayoutDashboard },
              { label: "Alumni", copy: "Network for life, not a goodbye", Icon: Sparkles }
            ].map(({ label, copy, Icon }) => (
              <div className="journey-node" key={label}>
                <span><Icon size={30} strokeWidth={2.25} /></span>
                <b>{label}</b>
                <small>{copy}</small>
              </div>
            ))}
          </div>
          <div className="one-id rv"><LockKeyhole size={18} /> Same ID at every step - that's the whole point.</div>
        </div>
      </section>

      <section className="landing-section features" id="features">
        <div className="landing-wrap">
          <span className="kicker rv">The platform</span>
          <h2 className="landing-h2 rv">Everything a campus needs to feel alive.</h2>
          <p className="landing-sub rv">One app for students, parents, teachers, and management, white-labelled per institution and connected across your group.</p>
          <div className="feature-grid">
            {[
              [GraduationCap, "Permanent Identity", "Immutable permanentId issued once and reused across institutions and role changes."],
              [CalendarDays, "Attendance & Marks", "Live attendance, assessments, report cards, and board-aware academic structures."],
              [Bot, "AI Study Buddy", "A personal learning companion aware of syllabus, board, and performance history."],
              [Megaphone, "Campus Feed", "Announcements, achievements, events, and moments in one living stream."],
              [ShieldCheck, "Safe Chat & Locker", "Approval-gated communication and secure document storage with child-safety controls."],
              [Search, "Universal Search", "Find any student, staff member, class, campus, or record across the group."]
            ].map(([Icon, title, copy], index) => (
              <article className={`feature-card rv d${index % 3}`} key={title}>
                <Icon size={25} />
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-section roles" id="roles">
        <div className="landing-wrap">
          <span className="kicker rv">One app, every role</span>
          <h2 className="landing-h2 rv">Same person, different login, same identity.</h2>
          <div className="role-tabs rv">
            <button className={activeRole === "student" ? "active" : ""} onClick={() => setActiveRole("student")}><Users size={17} /> Students & Parents</button>
            <button className={activeRole === "teacher" ? "active" : ""} onClick={() => setActiveRole("teacher")}><BookOpen size={17} /> Teachers</button>
            <button className={activeRole === "mgmt" ? "active" : ""} onClick={() => setActiveRole("mgmt")}><Building2 size={17} /> Management</button>
          </div>
          <div className="role-panel active rv">
            <div>
              <h3>{roles[activeRole].title}</h3>
              <p>{roles[activeRole].copy}</p>
              <ul>
                <li>Scope-based access for every role</li>
                <li>White-labelled screens per institution</li>
                <li>Group-wide continuity without data leakage</li>
              </ul>
            </div>
            <div className="role-mock">
              <div className="rm-head"><span>{roles[activeRole].initials}</span><div><b>{roles[activeRole].name}</b><small>{roles[activeRole].meta}</small></div></div>
              <i className="w80" /><i className="w60" /><i className="w45" />
              <div className="rm-stat">{roles[activeRole].stats.map(([value, label]) => <span key={label}><b>{value}</b><small>{label}</small></span>)}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-section layer">
        <div className="landing-wrap layer-grid">
          <div className="layer-stack rv">
            <div className="top"><Sparkles size={22} /><b>Apna Gurukul<small>Identity / Engagement / Community</small></b></div>
            <div><Network size={22} /><b>Clean integration layer<small>Data flows both ways</small></b></div>
            <div className="bottom"><WalletCards size={22} /><b>Your existing ERP<small>Fees, admissions, payroll stay put</small></b></div>
          </div>
          <div className="rv d1">
            <span className="kicker">No rip and replace</span>
            <h2 className="landing-h2">Keep your ERP. Add the layer it never had.</h2>
            <p className="landing-sub">Your ERP keeps handling operations. Apna Gurukul handles lifelong identity, engagement, safe community, and group-wide visibility.</p>
          </div>
        </div>
      </section>

      <section className="stats-band">
        {[
          ["1", "Permanent ID per learner"],
          ["4", "Boards: CBSE, ICSE, State, IB"],
          ["10+", "Modules in one white-label app"],
          ["Life", "Alumni connection"]
        ].map(([value, label]) => <div className="stat rv" key={label}><b>{value}</b><span>{label}</span></div>)}
      </section>

      <section className="landing-section quotes">
        <div className="landing-wrap">
          <span className="kicker rv">What leaders tell us</span>
          <h2 className="landing-h2 rv">Built with campuses, not just for them.</h2>
          <div className="quote-grid">
            {[
              ["GD", "A single identity across our campuses is exactly the gap."],
              ["PR", "We have an ERP for fees. We need something that makes the community feel connected."],
              ["TR", "A lifelong alumni network under our own brand changes the whole equation."]
            ].map(([who, quote], index) => <article className={`quote-card rv d${index}`} key={who}><span>{who}</span><p>{quote}</p></article>)}
          </div>
        </div>
      </section>

      <section className="landing-section faq">
        <div className="landing-wrap">
          <span className="kicker rv">Questions, answered</span>
          <h2 className="landing-h2 rv">Frequently asked.</h2>
          {[
            ["Does Apna Gurukul replace our ERP?", "No. It layers identity, engagement, search, community, and lifelong continuity on top of your existing ERP."],
            ["Can one platform support multiple boards?", "Yes. CBSE, ICSE, State, and IB are configuration choices, not separate products."],
            ["Is it really our brand on the app?", "Yes. Each institution gets its own name, logo, colors, app experience, and public site."]
          ].map(([q, a]) => <details className="faq-item rv" key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
      </section>

      <section className="landing-section login-section" id="login">
        <div className="landing-wrap login-grid">
          <div className="cta-box rv">
            <h2>Give every learner an identity that outlasts the classroom.</h2>
            <p>Use a demo login or create an account to enter the working Apna Gurukul app.</p>
            <div className="demo-logins">
              {demoUsers.map(([label, email]) => (
                <button key={email} onClick={() => {
                  setMode("login");
                  setForm((current) => ({ ...current, email, password: "password123" }));
                }}>
                  <strong>{label}</strong>
                  <small>{email}</small>
                </button>
              ))}
            </div>
          </div>
          <section className="auth-card rv d1">
            <div className="auth-tabs">
              <button className={!isRegister ? "active" : ""} onClick={() => setMode("login")}><LockKeyhole size={16} /> Login</button>
              <button className={isRegister ? "active" : ""} onClick={() => setMode("register")}><UserPlus size={16} /> Register</button>
            </div>
            <form onSubmit={(event) => {
              event.preventDefault();
              onSubmit(form);
            }}>
              {isRegister && <label>Full name<input value={form.name} onChange={(event) => update("name", event.target.value)} placeholder="Your name" /></label>}
              <label>Email<input type="email" value={form.email} onChange={(event) => update("email", event.target.value)} /></label>
              <label>Password<input type="password" value={form.password} onChange={(event) => update("password", event.target.value)} /></label>
              {isRegister && (
                <div className="auth-grid">
                  <label>Institution<select value={form.institutionId} onChange={(event) => update("institutionId", event.target.value)}>{config.institutions.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label>
                  <label>Role<select value={form.role} onChange={(event) => update("role", event.target.value)}>{config.roles.map((item) => <option value={item.id} key={item.id}>{item.label}</option>)}</select></label>
                </div>
              )}
              {error && <div className="auth-error">{error}</div>}
              <button className="auth-submit">{isRegister ? "Create account" : "Sign in"}</button>
            </form>
          </section>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-wrap">
          <b>Apna Gurukul</b>
          <span>One Identity. Every Institution. Forever.</span>
        </div>
      </footer>
    </main>
  );
}

function WebsiteFlipCard({ profile, onOpen }) {
  const [flipped, setFlipped] = useState(false);
  const stats = profile.stats || {};
  const color = profile.brandColor || "#6d28d9";
  const domain = `${String(profile.name || "institution").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.edu.in`;
  const clickable = typeof onOpen === "function";
  const benefits = getWebsiteBenefits(profile.type);
  const openWebsite = (event) => {
    event.stopPropagation();
    if (clickable) onOpen(profile);
  };
  return (
    <article
      className={`website-flip-card${flipped ? " is-flipped" : ""}`}
      style={{ "--siteColor": color }}
      role="button"
      tabIndex={0}
      aria-label={`${profile.name} public website preview. Tap to flip.`}
      onClick={() => setFlipped((value) => !value)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          setFlipped((value) => !value);
        }
      }}
    >
      <div className="website-flip-inner">
        <div className="website-flip-face website-flip-front">
          <div className="browser-preview">
            <div className="browser-bar">
              <i /><i /><i />
              <span>{domain}</span>
            </div>
            <div className="mini-site-nav">
              <b><span />{profile.name}</b>
              <em /><em /><em />
            </div>
            <div className="mini-site-hero">
              <strong>{profile.tagline || "A future-ready institution website"}</strong>
              <small>{profile.board || profile.type}</small>
              <span className="mini-site-button">Explore</span>
            </div>
            <div className="mini-site-stats">
              <span><b>{stats.students || "1.2k"}</b><small>Students</small></span>
              <span><b>{stats.staff || "68"}</b><small>Staff</small></span>
              <span><b>{stats.results || "98%"}</b><small>Results</small></span>
            </div>
          </div>
          <div className="website-card-meta">
            <h3>{profile.type || "Institution"}</h3>
            <span>Free ✦</span>
          </div>
        </div>
        <div className="website-flip-face website-flip-back">
          <h3>{profile.type || "Institution"} gets:</h3>
          <ul>
            {benefits.map((benefit) => <li key={benefit}>{benefit}</li>)}
          </ul>
          <div className="website-flip-price">₹0<small>public website included.</small></div>
          {clickable && <button type="button" onClick={openWebsite}>Open website</button>}
          <p>{profile.city || "City"} / {profile.board || "Affiliation configured"}</p>
        </div>
      </div>
    </article>
  );
}

function getWebsiteBenefits(type = "") {
  const lower = type.toLowerCase();
  if (lower.includes("school")) {
    return ["Admissions page, always current", "Events & achievements feed", "Faculty & facilities showcase", "Your domain, your branding"];
  }
  if (lower.includes("pu")) {
    return ["Combinations & syllabus pages", "Toppers & results wall", "CET/NEET highlights", "Admission enquiry built in"];
  }
  if (lower.includes("university")) {
    return ["All schools & programmes", "Research & campus pages", "Multi-campus rollup", "Auto-updated, zero effort"];
  }
  return ["Department & faculty pages", "Live placement stats", "Research & labs showcase", "SEO-ready, mobile-first"];
}

function getGeneratedPrograms(type = "") {
  const lower = type.toLowerCase();
  if (lower.includes("school")) {
    return [
      ["Pre-Primary", "Activity based foundation for ages 3-6."],
      ["Primary (1-5)", "Strong basics in language, maths and environmental science."],
      ["Middle (6-8)", "Concept-first learning with labs, projects and clubs."],
      ["High School (9-10)", "Board preparation with mentoring and test series."]
    ];
  }
  if (lower.includes("university")) {
    return [
      ["School of Computing", "Technology programmes with industry labs."],
      ["School of Management", "Leadership, entrepreneurship and placement readiness."],
      ["School of Sciences", "Research-led undergraduate and postgraduate programmes."],
      ["School of Design", "Creative problem solving and communication design."]
    ];
  }
  if (lower.includes("pu")) {
    return [
      ["Science", "PCMB and PCMC combinations for medicine and engineering paths."],
      ["Commerce", "Accounts, business studies and economics with foundation support."],
      ["Arts", "Humanities combinations for civil service and social science pathways."],
      ["Competitive Coaching", "CET, NEET and board exam preparation."]
    ];
  }
  return [
    ["Computer Science", "Software, AI and data systems with practical labs."],
    ["Electronics", "VLSI, embedded systems and communication technology."],
    ["Mechanical", "Design, thermal and manufacturing streams."],
    ["Civil", "Structures, transportation and smart cities."]
  ];
}

function GeneratedPublicWebsite({ profile, onBack }) {
  const color = profile.brandColor || "#111f5e";
  const stats = profile.stats || {};
  const facilities = profile.facilities?.length ? profile.facilities : ["Science labs", "Library", "Sports ground"];
  const programs = getGeneratedPrograms(profile.type);
  const initials = initialsFor(profile.name);

  return (
    <main className="generated-site" style={{ "--siteColor": color }}>
      <div className="generated-backbar">
        <button onClick={onBack}>Back to cards</button>
        <span>Generated by <b>Apna Gurukul</b> / Free</span>
      </div>
      <div className="generated-top">
        <span>{profile.email || "office@institution.edu.in"}</span>
        <span>{profile.city || "Campus city"}, India</span>
      </div>
      <nav className="generated-nav">
        <div className="generated-wrap">
          <a className="generated-logo" href="#site-top"><span>{initials}</span><b>{profile.name}<small>{profile.board || profile.type}</small></b></a>
          <div>
            <a href="#site-about">About</a>
            <a href="#site-programs">Programmes</a>
            <a href="#site-facilities">Facilities</a>
            <a href="#site-achievements">Achievements</a>
            <a href="#site-contact">Contact</a>
          </div>
          <a className="generated-cta" href="#site-contact">Admissions Open</a>
        </div>
      </nav>

      <header className="generated-hero" id="site-top">
        <div className="generated-wrap generated-hero-grid">
          <div>
            <div className="generated-badges">
              <span>{profile.board || profile.type}</span>
              {profile.established && <span>Estd. {profile.established}</span>}
              <span>Admissions Open 2026-27</span>
            </div>
            <h1>{profile.name}</h1>
            <p>{profile.tagline || "A future-ready institution built for students and families."}</p>
            <div className="generated-actions">
              <a href="#site-contact">Apply for Admission</a>
              <a href="#site-about">Explore Campus</a>
            </div>
          </div>
          <div className="generated-art">{initials}</div>
        </div>
      </header>

      <section className="generated-stats">
        <div className="generated-wrap">
          <span><b>{stats.students || "1.2k"}</b><small>Students</small></span>
          <span><b>{stats.staff || "68"}</b><small>Staff</small></span>
          <span><b>{stats.results || "98%"}</b><small>Results</small></span>
          <span><b>{profile.established || "2001"}</b><small>Established</small></span>
        </div>
      </section>

      <section className="generated-section" id="site-about">
        <div className="generated-wrap">
          <span className="generated-kicker">About Us</span>
          <h2>Welcome to {profile.name}</h2>
          <p>{profile.name} is a {profile.board || profile.type} institution in {profile.city || "your city"}. {profile.tagline || "The campus combines strong academics with a culture where every student is known by name."}</p>
        </div>
      </section>

      <section className="generated-section generated-alt" id="site-programs">
        <div className="generated-wrap">
          <span className="generated-kicker">Academics</span>
          <h2>Programmes We Offer</h2>
          <div className="generated-card-grid">
            {programs.map(([title, copy]) => <article key={title}><b>{title}</b><p>{copy}</p></article>)}
          </div>
        </div>
      </section>

      <section className="generated-section" id="site-facilities">
        <div className="generated-wrap">
          <span className="generated-kicker">Campus Life</span>
          <h2>Facilities</h2>
          <div className="generated-facilities">{facilities.map((item) => <span key={item}>{item}</span>)}</div>
          <div className="generated-gallery"><div>Campus</div><div>Library</div><div>Labs</div><div>Sports</div></div>
        </div>
      </section>

      <section className="generated-section generated-alt" id="site-achievements">
        <div className="generated-wrap">
          <span className="generated-kicker">Pride of the Campus</span>
          <h2>Recent Achievements</h2>
          <div className="generated-achievements">
            <article><b>Academic excellence</b><small>{stats.results || "98%"} latest results</small></article>
            <article><b>Campus growth</b><small>{stats.students || "1.2k"} active learners</small></article>
            <article><b>Faculty strength</b><small>{stats.staff || "68"} staff members</small></article>
          </div>
          {(profile.principalName || profile.principalQuote) && (
            <div className="generated-principal">
              <span>{initialsFor(profile.principalName || profile.name)}</span>
              <div>
                <blockquote>{profile.principalQuote || "We are committed to every student who joins our family."}</blockquote>
                <b>{profile.principalName || "Principal"}<small>Principal, {profile.name}</small></b>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="generated-contact" id="site-contact">
        <div className="generated-wrap">
          <div>
            <h2>Admissions Open 2026-27</h2>
            <p>Visit the campus, call us, or drop an enquiry. The admissions team responds quickly.</p>
            <span>{profile.phone || "+91 98765 43210"}</span>
            <span>{profile.email || "office@institution.edu.in"}</span>
            <span>{profile.address || profile.city || "Campus address"}</span>
          </div>
          <form>
            <h3>Quick Enquiry</h3>
            <input placeholder="Parent / Student name" />
            <input placeholder="Phone number" />
            <textarea rows="3" placeholder="Which class / course are you looking for?" />
            <button type="button">Send Enquiry</button>
          </form>
        </div>
      </section>

      <footer className="generated-footer">
        <div className="generated-wrap">
          <span>© 2026 {profile.name}. All rights reserved.</span>
          <span>Website generated free by Apna Gurukul</span>
        </div>
      </footer>
    </main>
  );
}

function WebsiteGeneratorView({ institution, profiles, onSave }) {
  const existing = profiles.find((profile) => profile.institutionId === institution?.id);
  const [form, setForm] = useState(() => ({
    institutionId: institution?.id || "cmr-engg",
    visibility: existing?.visibility || "public",
    name: existing?.name || institution?.name || "",
    type: existing?.type || institution?.type || "College",
    board: existing?.board || "VTU Affiliated",
    city: existing?.city || "Bengaluru",
    address: existing?.address || "",
    phone: existing?.phone || "+91 98765 43210",
    email: existing?.email || "admissions@institution.edu.in",
    tagline: existing?.tagline || "Building learners, leaders, and lifelong alumni.",
    established: existing?.established || String(institution?.stats?.years ? new Date().getFullYear() - institution.stats.years : 2001),
    brandColor: existing?.brandColor || institution?.theme?.primary || "#6d28d9",
    principalName: existing?.principalName || "",
    principalQuote: existing?.principalQuote || "We prepare students for the world they will help build.",
    facilities: existing?.facilities?.join(", ") || "Innovation labs, Digital library, Sports ground, Transport",
    students: existing?.stats?.students || institution?.stats?.students?.toLocaleString("en-IN") || "1.2k",
    staff: existing?.stats?.staff || institution?.stats?.faculty || "68",
    results: existing?.stats?.results || "98%"
  }));
  const [status, setStatus] = useState("");

  useEffect(() => {
    setForm((current) => ({ ...current, institutionId: institution?.id || current.institutionId, name: current.name || institution?.name || "" }));
  }, [institution]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setStatus("Saving...");
    try {
      await onSave({
        ...form,
        facilities: form.facilities.split(",").map((item) => item.trim()).filter(Boolean),
        stats: { students: form.students, staff: form.staff, results: form.results }
      });
      setStatus(form.visibility === "public" ? "Published publicly on the home page." : "Saved privately for your institution workspace.");
    } catch (error) {
      setStatus(error.response?.data?.message || "Unable to save website profile.");
    }
  }

  const preview = {
    ...form,
    facilities: form.facilities.split(",").map((item) => item.trim()).filter(Boolean),
    stats: { students: form.students, staff: form.staff, results: form.results }
  };

  return (
    <section className="website-builder-screen">
      <div className="builder-head">
        <div>
          <PanelTitle icon={Sparkles} title="Website Generator" />
          <p className="subtle">Management-only website builder. Public profiles appear on the landing page; private profiles are visible only to your institution users and super-admin.</p>
        </div>
        <span className={form.visibility === "public" ? "visibility-pill public" : "visibility-pill"}>{form.visibility}</span>
      </div>

      <div className="website-builder-grid">
        <form className="website-builder-form panel" onSubmit={submit}>
          <div className="visibility-toggle">
            <span>Visibility</span>
            <button type="button" className={form.visibility === "private" ? "active" : ""} onClick={() => update("visibility", "private")}>Private</button>
            <button type="button" className={form.visibility === "public" ? "active" : ""} onClick={() => update("visibility", "public")}>Public</button>
          </div>
          <div className="form-grid">
            <label>Institution name<input value={form.name} onChange={(event) => update("name", event.target.value)} /></label>
            <label>Type<input value={form.type} onChange={(event) => update("type", event.target.value)} /></label>
            <label>Board / affiliation<input value={form.board} onChange={(event) => update("board", event.target.value)} /></label>
            <label>City<input value={form.city} onChange={(event) => update("city", event.target.value)} /></label>
            <label>Address<input value={form.address} onChange={(event) => update("address", event.target.value)} /></label>
            <label>Established<input value={form.established} onChange={(event) => update("established", event.target.value)} /></label>
            <label>Phone<input value={form.phone} onChange={(event) => update("phone", event.target.value)} /></label>
            <label>Email<input value={form.email} onChange={(event) => update("email", event.target.value)} /></label>
            <label>Brand color<input type="color" value={form.brandColor} onChange={(event) => update("brandColor", event.target.value)} /></label>
            <label className="span-2">Tagline<input value={form.tagline} onChange={(event) => update("tagline", event.target.value)} /></label>
            <label>Principal name<input value={form.principalName} onChange={(event) => update("principalName", event.target.value)} /></label>
            <label className="span-3">Principal quote<textarea rows="3" value={form.principalQuote} onChange={(event) => update("principalQuote", event.target.value)} /></label>
            <label className="span-3">Facilities, comma separated<input value={form.facilities} onChange={(event) => update("facilities", event.target.value)} /></label>
            <label>Students<input value={form.students} onChange={(event) => update("students", event.target.value)} /></label>
            <label>Staff<input value={form.staff} onChange={(event) => update("staff", event.target.value)} /></label>
            <label>Results<input value={form.results} onChange={(event) => update("results", event.target.value)} /></label>
          </div>
          {status && <div className="save-status">{status}</div>}
          <button className="auth-submit" type="submit">Save Website Profile</button>
        </form>

        <div className="website-preview-panel">
          <WebsiteFlipCard profile={preview} />
          <div className="website-detail-preview">
            <h3>{form.name}</h3>
            <p>{form.tagline}</p>
            <div>{preview.facilities.map((facility) => <span key={facility}>{facility}</span>)}</div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Dashboard({ dashboard, profile, user, institution, role, roleMeta }) {
  const identity = profile?.identity;
  const hasAcademicRecords = profile && !profile.isAccountFallback;
  const displayName = identity?.name || user.name;
  const feeDue = profile?.fees?.reduce((sum, item) => item.status === "paid" ? sum : sum + (item.amount || 0), 0) || 0;
  const cards = hasAcademicRecords
    ? [
        ["Attendance", `${identity.attendance}%`, CalendarDays],
        ["Marks average", `${identity.marksAverage}%`, BookOpen],
        ["Fee due", formatMoney(feeDue), CreditCard],
        ["Academic ID", identity.usn, GraduationCap]
      ]
    : [
        ["Account", "Active", Users],
        ["Role", roleMeta?.label || "User", ShieldCheck],
        ["Institution", institution?.name || "Assigned", Building2],
        ["Linked student", user.childIdentityIds?.length ? `${user.childIdentityIds.length}` : "None", Network]
      ];
  const accountRows = hasAcademicRecords
    ? [
        `${displayName} / ${identity.course} / ${identity.section}`,
        `${profile.attendance.length} attendance records`,
        `${profile.marks.length} mark records`,
        `${profile.fees.length} fee records`
      ]
    : [
        `${user.name} is signed in as ${roleMeta?.label || "User"}`,
        `${institution?.name || "Institution"} / ${user.email}`,
        "No student academic identity is linked to this account"
      ];

  return (
    <div className="stack">
      <section className="hero-panel">
        <div>
          <span className="eyebrow">{roleMeta?.label || "User"} dashboard</span>
          <h2>Welcome, {displayName}.</h2>
          <p>{hasAcademicRecords ? `${identity.course} / ${identity.section} / ${identity.usn}` : `Your ${institution?.name || "Apna Gurukul"} account is active. Academic records will appear here after a student identity is linked.`}</p>
        </div>
        <div className="proof">
          <strong>{initialsFor(displayName)}</strong>
          <span>{institution?.name || "Apna Gurukul"}</span>
        </div>
      </section>

      <section className="metric-grid">
        {cards.map(([label, value, Icon]) => (
          <article className="metric" key={label}>
            <Icon size={20} />
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </section>

      <section className="two-col">
        <div className="panel">
          <PanelTitle icon={Megaphone} title={`Updates for ${displayName}`} />
          {dashboard.posts.length ? dashboard.posts.map((post) => (
            <article className="feed-card" key={post.id}>
              <span>{post.tag}</span>
              <h3>{post.title}</h3>
              <p>{post.body}</p>
              <small>{post.author} / {post.reactions} reactions / {post.comments} comments</small>
            </article>
          )) : <DataBlock title="No updates" rows={[]} emptyText={`No updates are available for ${institution?.name || "this institution"} right now.`} />}
        </div>
        <div className="panel">
          <PanelTitle icon={ShieldCheck} title="Account Summary" />
          <DataBlock title={displayName} rows={accountRows} />
        </div>
      </section>
    </div>
  );
}

function SearchView({ results, query, onOpenProfile }) {
  return (
    <section className="panel">
      <PanelTitle icon={Search} title="Universal Search" />
      <p className="subtle">{query ? `Showing matches for "${query}"` : "Browse all identities and institutions scoped to the selected tenant."}</p>
      <div className="result-list">
        {results.map((item) => (
          <button className="result-row" key={`${item.resultType}-${item.id || item.domain}`} onClick={() => item.resultType !== "institution" && onOpenProfile(item.id)}>
            <span className="avatar">{item.avatar || item.name?.slice(0, 2) || "IN"}</span>
            <div>
              <strong>{item.name}</strong>
              <small>{item.resultType === "institution" ? `${item.group} / ${item.domain}` : `${item.usn} / ${item.course} / ${item.section}`}</small>
            </div>
            <em>{item.resultType}</em>
          </button>
        ))}
      </div>
    </section>
  );
}

function ProfileView({ profile }) {
  if (!profile) return null;
  const { identity } = profile;
  const hasAcademicRecords = !profile.isAccountFallback;
  return (
    <div className="two-col wide-left">
      <section className="panel identity-card">
        <div className="identity-head">
          <span className="big-avatar">{identity.avatar}</span>
          <div>
            <h2>{identity.name}</h2>
            <p>{identity.usn} / {identity.course} / {identity.section}</p>
            <div className="chips">{identity.roles.map((role) => <span key={role}>{role}</span>)}</div>
          </div>
        </div>
        <div className="mini-metrics">
          <span><strong>{hasAcademicRecords ? `${identity.attendance}%` : "N/A"}</strong> Attendance</span>
          <span><strong>{hasAcademicRecords ? `${identity.marksAverage}%` : "N/A"}</strong> Marks</span>
          <span><strong>{hasAcademicRecords ? formatMoney(identity.feeDue) : "N/A"}</strong> Due</span>
        </div>
        <h3>Time Capsule</h3>
        <div className="timeline">
          {identity.timeline.map((item) => (
            <div className="time-item" key={`${item.year}-${item.title}`}>
              <b>{item.year}</b>
              <span>{item.title}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="panel">
        <PanelTitle icon={BookOpen} title="360 Record" />
        <DataBlock title="Attendance" rows={profile.attendance.map((item) => `${item.subject}: ${Math.round((item.present / item.total) * 100)}%`)} emptyText="No attendance records for this account." />
        <DataBlock title="Marks" rows={profile.marks.map((item) => `${item.subject}: ${item.score}/${item.max} (${item.exam})`)} emptyText="No mark records for this account." />
        <DataBlock title="Fees" rows={profile.fees.map((item) => `${item.title}: ${item.status} / ${formatMoney(item.amount)}`)} emptyText="No fee records for this account." />
      </section>
    </div>
  );
}

function moduleRecords(module, { dashboard, profile, learning, user, institution, role }) {
  const identity = profile?.identity;
  const hasAcademicRecords = profile && !profile.isAccountFallback;
  const common = {
    institution: [
      `Institution: ${institution?.name || "Not selected"}`,
      `Type: ${institution?.type || "Not set"}`,
      `Active account: ${user.name} (${role})`
    ],
    profile: [
      `Name: ${identity?.name || user.name}`,
      `Identifier: ${identity?.usn || user.email}`,
      `Membership: ${institution?.name || "Institution"} / ${role}`
    ]
  };

  if (module.id.includes("attendance")) {
    return hasAcademicRecords ? profile.attendance.map((item) => `${item.subject}: ${Math.round((item.present / item.total) * 100)}%`) : [`No linked attendance records for ${user.name}.`];
  }
  if (module.id.includes("marks") || module.id.includes("grades")) {
    return hasAcademicRecords ? profile.marks.map((item) => `${item.subject}: ${item.score}/${item.max} (${item.exam})`) : [`No linked marks for ${user.name}.`];
  }
  if (module.id.includes("fee")) {
    return hasAcademicRecords ? profile.fees.map((item) => `${item.title}: ${formatMoney(item.amount)} / ${item.status}`) : [`No linked fee records for ${user.name}.`];
  }
  if (module.id.includes("notice") || module.id.includes("announcement")) {
    return dashboard.posts.length ? dashboard.posts.map((post) => `${post.title}: ${post.body}`) : [`No notices for ${institution?.name || "this institution"}.`];
  }
  if (module.id.includes("event")) {
    return dashboard.posts.filter((post) => post.tag === "Event").map((post) => post.title);
  }
  if (module.id.includes("material") || module.id.includes("notes")) {
    return learning?.notes?.map((item) => `${item.subject}: ${item.title}`) || [];
  }
  if (module.id.includes("doubt")) {
    return learning?.doubts?.map((item) => `${item.subject}: ${item.question}`) || [];
  }
  if (module.id.includes("live")) {
    return learning?.liveClasses?.map((item) => `${item.title}: ${item.status}`) || [];
  }
  if (module.id.includes("people") || module.id.includes("students") || module.id.includes("classes")) {
    return [
      `Students: ${dashboard.metrics.activeUsers}`,
      `Attendance average: ${dashboard.metrics.attendanceAverage}%`,
      `Open doubts: ${dashboard.metrics.openDoubts || 0}`
    ];
  }
  if (module.id.includes("dashboard") || module.id.includes("reports") || module.id.includes("exports")) {
    return [
      `Active identities: ${dashboard.metrics.activeUsers}`,
      `Attendance average: ${dashboard.metrics.attendanceAverage}%`,
      `Visible fee due: ${formatMoney(dashboard.metrics.feeDue)}`
    ];
  }
  if (module.id.includes("profile")) return common.profile;
  return common.institution;
}

function ModuleView({ module, profile, dashboard, learning, user, institution, role }) {
  if (!module) return <section className="panel">Module not found.</section>;
  const Icon = module.icon;
  const records = moduleRecords(module, { dashboard, profile, learning, user, institution, role });
  const writes = module.writes?.length ? module.writes : ["Read-only"];

  return (
    <section className="panel module-screen">
      <div className="module-screen-head">
        <div>
          <PanelTitle icon={Icon} title={module.label} />
          <p className="subtle">{module.description}</p>
        </div>
        <span className={module.status === "Restricted" ? "module-status restricted" : "module-status"}>{module.status}</span>
      </div>
      <div className="action-row">
        {module.actions.map((action) => <button key={action}>{action}</button>)}
      </div>
      <div className="board-grid">
        <DataBlock title="Current Screen Data" rows={records} emptyText="No records available for this module yet." />
        <DataBlock title="Reads From" rows={module.reads} />
        <DataBlock title="Writes To" rows={writes} />
      </div>
    </section>
  );
}

function LearningView({ learning }) {
  return (
    <div className="two-col">
      <section className="panel">
        <PanelTitle icon={Bot} title="AI Study Buddy" />
        <div className="ai-answer">
          <Sparkles size={19} />
          <p>{learning?.aiSample.answer}</p>
          <small>{learning?.aiSample.citations.join(" / ")}</small>
        </div>
        <h3>Doubt Solver</h3>
        {learning?.doubts.map((item) => (
          <article className="feed-card" key={item.id}>
            <span>{item.status}</span>
            <h3>{item.question}</h3>
            <p>{item.answer || "Awaiting faculty answer"}</p>
            <small>{item.subject} / {item.askedBy}</small>
          </article>
        ))}
      </section>
      <section className="panel">
        <PanelTitle icon={BookOpen} title="Notes Vault" />
        {learning?.notes.map((item) => (
          <div className="list-line" key={item.id}>
            <strong>{item.title}</strong>
            <small>{item.subject} / {item.uploadedBy} / {item.chunks} AI chunks</small>
          </div>
        ))}
      </section>
    </div>
  );
}

function AcademicsView({ profile, dashboard, user, institution, roleMeta }) {
  const identity = profile?.identity;
  const hasAcademicRecords = profile && !profile.isAccountFallback;
  const learnerName = identity?.name || user.name;
  const attendanceRows = profile?.attendance?.map((item) => `${item.subject}: ${Math.round((item.present / item.total) * 100)}%`) || [];
  const marksRows = profile?.marks?.map((item) => `${item.subject}: ${item.score}/${item.max} (${item.exam})`) || [];
  const timetableRows = hasAcademicRecords
    ? [
        `${learnerName} / ${identity.usn}`,
        `${identity.course} / ${identity.section}`,
        `${identity.year} academic profile`
      ]
    : [];
  const reportRows = hasAcademicRecords
    ? [
        `${learnerName} attendance summary: ${identity.attendance}%`,
        `${learnerName} marks average: ${identity.marksAverage}%`,
        `Institution attendance average ${dashboard.metrics.attendanceAverage}%`
      ]
    : [
        `${user.name} is signed in as ${roleMeta?.label || "User"}`,
        `${institution?.name || "Institution"} account: ${user.email}`
      ];

  return (
    <section className="panel">
      <PanelTitle icon={BookOpen} title="Academics" />
      <div className="board-grid">
        <DataBlock title="Timetable" rows={timetableRows} emptyText={`No timetable is linked to ${learnerName}.`} />
        <DataBlock title="Assignments" rows={[...attendanceRows, ...marksRows]} emptyText={`No assignments or academic records are linked to ${learnerName}.`} />
        <DataBlock title="Reports" rows={reportRows} />
      </div>
    </section>
  );
}

function FeesView({ profile, user }) {
  const identity = profile?.identity;
  const learnerName = identity?.name || user.name;
  const feeRows = profile?.fees?.map((item) => `${item.title}: ${formatMoney(item.amount)} / ${item.status}`) || [];
  const userDue = profile?.fees?.reduce((sum, item) => item.status === "paid" ? sum : sum + (item.amount || 0), 0) || 0;

  return (
    <section className="panel">
      <PanelTitle icon={CreditCard} title="Fees & Recovery" />
      <div className="fee-strip">
        <strong>{formatMoney(userDue)}</strong>
        <span>{learnerName} visible outstanding</span>
        <button>Send reminders</button>
      </div>
      <DataBlock title={`${learnerName} fee status`} rows={feeRows} emptyText={`No fee records are linked to ${learnerName}.`} />
    </section>
  );
}

function LiveView({ learning }) {
  return (
    <section className="panel">
      <PanelTitle icon={PlayCircle} title="Live Classes" />
      <div className="live-grid">
        {learning?.liveClasses.map((item) => (
          <article className="live-card" key={item.id}>
            <PlayCircle size={42} />
            <h3>{item.title}</h3>
            <p>{item.host}</p>
            <span>{item.status} / {item.viewers} viewers</span>
          </article>
        ))}
      </div>
    </section>
  );
}

function PublicSiteView({ publicSite }) {
  if (!publicSite) return <section className="panel">No public site data for this institution.</section>;
  const { institution } = publicSite;
  return (
    <section className="public-site" style={{ "--site": institution.theme.primary }}>
      <div className="site-nav">
        <strong>{institution.name}</strong>
        <span>{institution.domain}</span>
      </div>
      <div className="site-hero">
        <p>Powered by Apna Gurukul public website engine</p>
        <h2>Shaping learners, leaders, and lifelong alumni.</h2>
        <button>Apply Now</button>
      </div>
      <div className="site-stats">
        <span><b>{institution.stats.students.toLocaleString("en-IN")}+</b> Students</span>
        <span><b>{institution.stats.faculty}</b> Faculty</span>
        <span><b>{institution.stats.years}</b> Years</span>
      </div>
      <div className="program-row">{institution.programs.map((item) => <span key={item}>{item}</span>)}</div>
    </section>
  );
}

function GrowthView({ dashboard }) {
  return (
    <div className="two-col">
      <section className="panel">
        <PanelTitle icon={WalletCards} title="Pricing" />
        {dashboard.plans.map((plan) => (
          <article className="plan" key={plan.name}>
            <strong>{plan.name}</strong>
            <span>{plan.price ? `₹${plan.price}/student/year` : "Custom"}</span>
            <p>{plan.includes}</p>
          </article>
        ))}
      </section>
      <section className="panel">
        <PanelTitle icon={Network} title="Dense, Then Wide" />
        <ul className="clean-list">
          <li>Start with one section pilot, live in a week.</li>
          <li>Measure attendance checks, AI questions, fees recovered, and parent engagement.</li>
          <li>Expand to same trust: school to PU to degree using warm-join identity.</li>
          <li>Use proof numbers for nearby city-cluster sales.</li>
        </ul>
      </section>
    </div>
  );
}

function PermissionsView({ roles, currentRole, user, institution }) {
  const activeRole = roles.find((role) => role.id === currentRole);
  const visibleRoles = activeRole ? [activeRole] : [];

  return (
    <section className="panel">
      <PanelTitle icon={ShieldCheck} title="Roles & Permissions" />
      <p className="subtle">{user.name} is signed in as {activeRole?.label || currentRole} for {institution?.name || "this institution"}.</p>
      <div className="permission-grid permission-grid-single">
        {visibleRoles.map((role) => (
          <article className={`permission-card ${currentRole === role.id ? "active" : ""}`} key={role.id}>
            <h3>{role.label}</h3>
            <div>
              <strong>Can do</strong>
              {role.can.map((item) => <p key={item}>{item}</p>)}
            </div>
            <div>
              <strong>Cannot do</strong>
              {role.cannot.map((item) => <p key={item}>{item}</p>)}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function PanelTitle({ icon: Icon, title }) {
  return <div className="panel-title"><Icon size={18} /><h2>{title}</h2></div>;
}

function DataBlock({ title, rows = [], emptyText = "No records found." }) {
  return (
    <div className="data-block">
      <h3>{title}</h3>
      {rows.length ? rows.map((row) => <p key={row}>{row}</p>) : <p>{emptyText}</p>}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
