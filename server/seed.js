import "dotenv/config";
import mongoose from "mongoose";
import { allData } from "./data.js";
import { Institution } from "./models/Institution.js";
import { Identity } from "./models/Identity.js";
import { User } from "./models/User.js";
import bcrypt from "bcryptjs";

if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is required to seed MongoDB.");
  process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI);
await Institution.deleteMany({});
await Identity.deleteMany({});
await User.deleteMany({});
await Institution.insertMany(allData.institutions);
await Identity.insertMany(allData.identities);
await User.insertMany(
  await Promise.all(
    allData.seedUsers.map(async ({ password, ...user }) => ({
      ...user,
      passwordHash: await bcrypt.hash(password, 10)
    }))
  )
);

const extraCollections = {
  feedposts: allData.feedPosts,
  attendance: allData.attendance,
  marks: allData.marks,
  fees: allData.fees,
  doubts: allData.doubts,
  notes: allData.notes,
  liveclasses: allData.liveClasses,
  billingplans: allData.billingPlans,
  roles: allData.roles
};

for (const [name, records] of Object.entries(extraCollections)) {
  const collection = mongoose.connection.db.collection(name);
  await collection.deleteMany({});
  if (records.length) await collection.insertMany(records);
}

await mongoose.disconnect();

console.log("Apna Gurukul seed data inserted.");
