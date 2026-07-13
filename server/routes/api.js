import { Router } from "express";
import { allData, roles } from "../data.js";
import { authenticate, loginUser, registerUser } from "../auth.js";
import { getData, getIdentities, getInstitutions, getWebsiteProfiles, saveWebsiteProfile } from "../store.js";

export const api = Router();

api.get("/health", (req, res) => {
  res.json({ ok: true, service: "Apna Gurukul API", mode: "mern-v1" });
});

api.post("/auth/login", async (req, res) => {
  const result = await loginUser(req.body.email, req.body.password);
  if (!result) return res.status(401).json({ message: "Invalid email or password" });
  res.json(result);
});

api.post("/auth/register", async (req, res) => {
  try {
    if (!req.body.name || !req.body.email || !req.body.password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }
    if (String(req.body.password).length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters" });
    }
    const result = await registerUser(req.body);
    res.status(201).json(result);
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || "Unable to register" });
  }
});

api.get("/auth/me", authenticate, (req, res) => {
  res.json({ user: req.user });
});

api.get("/config", async (req, res) => {
  res.json({
    institutions: await getInstitutions(),
    roles,
    pillars: ["Lifelong identity", "White-label per institution", "Useful basics first"]
  });
});

api.get("/institutions", async (req, res) => {
  res.json(await getInstitutions());
});

api.get("/dashboard", async (req, res) => {
  const institutionId = req.query.institutionId || "cmr-engg";
  const institutions = await getInstitutions();
  const institution = institutions.find((item) => item.id === institutionId) || institutions[0];
  const identities = (await getIdentities()).filter((item) => item.institutionId === institution.id);
  const posts = allData.feedPosts.filter((item) => item.institutionId === institution.id);
  const openDoubts = allData.doubts.filter((item) => item.institutionId === institution.id && item.status === "open").length;
  const live = allData.liveClasses.filter((item) => item.institutionId === institution.id);

  res.json({
    institution,
    metrics: {
      activeUsers: identities.length,
      attendanceAverage: Math.round(identities.reduce((sum, item) => sum + (item.attendance || 0), 0) / Math.max(identities.length, 1)),
      feeDue: institution.stats?.feeDue || 0,
      warmJoin: institution.stats?.warmJoin || 0,
      openDoubts,
      liveViewers: live.reduce((sum, item) => sum + item.viewers, 0)
    },
    posts,
    live,
    plans: allData.billingPlans
  });
});

api.get("/search", async (req, res) => {
  const q = String(req.query.q || "").toLowerCase().trim();
  const institutionId = req.query.institutionId;
  const identities = await getIdentities();
  const institutions = await getInstitutions();

  const identityResults = identities
    .filter((item) => !institutionId || item.institutionId === institutionId)
    .filter((item) => {
      const haystack = [item.name, item.id, item.usn, item.course, item.section, item.origin, ...(item.roles || [])].join(" ").toLowerCase();
      return !q || haystack.includes(q);
    })
    .map((item) => ({ ...item, resultType: item.roles?.includes("faculty") ? "faculty" : "student" }));

  const institutionResults = institutions
    .filter((item) => {
      const haystack = [item.name, item.group, item.type, item.domain, ...(item.programs || [])].join(" ").toLowerCase();
      return !q || haystack.includes(q);
    })
    .map((item) => ({ ...item, resultType: "institution" }));

  res.json({ query: q, results: [...identityResults, ...institutionResults] });
});

api.get("/profiles/:id", async (req, res) => {
  const identities = await getIdentities();
  const identity = identities.find((item) => item.id === req.params.id || item.usn === req.params.id);
  if (!identity) return res.status(404).json({ message: "Profile not found" });

  res.json({
    identity,
    attendance: allData.attendance.filter((item) => item.identityId === identity.id),
    marks: allData.marks.filter((item) => item.identityId === identity.id),
    fees: allData.fees.filter((item) => item.identityId === identity.id),
    doubts: allData.doubts.filter((item) => item.askedBy === identity.name)
  });
});

api.get("/learning", (req, res) => {
  const institutionId = req.query.institutionId || "cmr-engg";
  res.json({
    doubts: allData.doubts.filter((item) => item.institutionId === institutionId),
    notes: allData.notes.filter((item) => item.institutionId === institutionId),
    liveClasses: allData.liveClasses.filter((item) => item.institutionId === institutionId),
    aiSample: {
      answer: "A good split creates purer child nodes, so weighted entropy drops. Source: Dr. Divya's ML notes, Decision Trees and Entropy.",
      citations: ["Decision Trees and Entropy", "ML Lab: Model Evaluation"]
    }
  });
});

api.get("/public-site/:institutionId", async (req, res) => {
  const institutions = await getInstitutions();
  const institution = institutions.find((item) => item.id === req.params.institutionId);
  if (!institution) return res.status(404).json({ message: "Institution not found" });

  res.json({
    institution,
    news: allData.feedPosts.filter((item) => item.institutionId === institution.id),
    highlights: [
      "Auto-built public website from institution data",
      "Admissions leads flow into management dashboard",
      "Programs, achievements and campus news update from Apna Gurukul"
    ]
  });
});

api.get("/website-profiles/public", async (req, res) => {
  res.json({ profiles: await getWebsiteProfiles() });
});

api.get("/website-profiles", authenticate, async (req, res) => {
  res.json({ profiles: await getWebsiteProfiles(req.user) });
});

api.post("/website-profiles", authenticate, async (req, res) => {
  try {
    const profile = await saveWebsiteProfile(req.body, req.user);
    res.status(201).json({ profile });
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || "Unable to save website profile" });
  }
});

api.get("/raw/:name", async (req, res) => {
  res.json(await getData(req.params.name));
});
