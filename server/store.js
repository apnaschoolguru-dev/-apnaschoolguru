import { allData } from "./data.js";
import { Institution } from "./models/Institution.js";
import { Identity } from "./models/Identity.js";

let useMongo = false;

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
