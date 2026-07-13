import { allData } from "./data.js";
import { Institution } from "./models/Institution.js";
import { Identity } from "./models/Identity.js";

let useMongo = false;
const websiteProfiles = [
  {
    id: "site-cmr-engg",
    institutionId: "cmr-engg",
    ownerUserId: "user-admin",
    visibility: "public",
    name: "CMR Engineering",
    type: "Engineering College",
    board: "VTU Affiliated",
    city: "Bengaluru",
    address: "CMR Knowledge Park, Bengaluru",
    phone: "+91 98765 43210",
    email: "admissions@cmr.edu.in",
    tagline: "Engineering the future with industry-ready learning.",
    established: "2001",
    brandColor: "#6d28d9",
    principalName: "Dr. Kavitha Rao",
    principalQuote: "We prepare students for the world they will help build.",
    facilities: ["Innovation labs", "Digital library", "Placement cell", "Sports arena"],
    stats: { students: "3.2k", staff: "180", results: "91%" },
    updatedAt: new Date().toISOString()
  }
];

export function setMongoMode(value) {
  useMongo = value;
}

async function collection(name, model) {
  if (!useMongo || !model) return allData[name];
  const rows = await model.find({}, { _id: 0, __v: 0 }).lean();
  return rows.length ? rows : allData[name];
}

export async function getInstitutions() {
  return collection("institutions", Institution);
}

export async function getIdentities() {
  return collection("identities", Identity);
}

export async function getData(name) {
  if (name === "institutions") return getInstitutions();
  if (name === "identities") return getIdentities();
  return allData[name] || [];
}

export async function getWebsiteProfiles(viewer) {
  if (!viewer) return websiteProfiles.filter((profile) => profile.visibility === "public");
  const memberships = viewer.memberships || [];
  const isSuperAdmin = memberships.some((membership) => membership.role === "super-admin");
  const institutionIds = memberships.map((membership) => membership.institutionId);

  return websiteProfiles.filter((profile) => (
    profile.visibility === "public" ||
    isSuperAdmin ||
    institutionIds.includes(profile.institutionId)
  ));
}

export async function saveWebsiteProfile(input, user) {
  const memberships = user.memberships || [];
  const institutionId = input.institutionId || memberships[0]?.institutionId;
  const canManage = memberships.some((membership) => (
    membership.institutionId === institutionId && membership.role === "management"
  ));

  if (!canManage) {
    const error = new Error("Only management users can create or update institution websites");
    error.status = 403;
    throw error;
  }

  const profile = {
    id: input.id || `site-${institutionId}`,
    institutionId,
    ownerUserId: user.id,
    visibility: input.visibility === "private" ? "private" : "public",
    name: String(input.name || "").trim(),
    type: String(input.type || "Institution").trim(),
    board: String(input.board || "").trim(),
    city: String(input.city || "").trim(),
    address: String(input.address || "").trim(),
    phone: String(input.phone || "").trim(),
    email: String(input.email || "").trim(),
    tagline: String(input.tagline || "").trim(),
    established: String(input.established || "").trim(),
    brandColor: input.brandColor || "#6d28d9",
    principalName: String(input.principalName || "").trim(),
    principalQuote: String(input.principalQuote || "").trim(),
    facilities: Array.isArray(input.facilities) ? input.facilities.filter(Boolean) : [],
    stats: input.stats || {},
    updatedAt: new Date().toISOString()
  };

  if (!profile.name) {
    const error = new Error("Institution name is required");
    error.status = 400;
    throw error;
  }

  const index = websiteProfiles.findIndex((item) => item.id === profile.id || item.institutionId === institutionId);
  if (index >= 0) websiteProfiles[index] = { ...websiteProfiles[index], ...profile };
  else websiteProfiles.push(profile);

  return profile;
}
