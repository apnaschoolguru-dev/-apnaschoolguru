import mongoose from "mongoose";

const identitySchema = new mongoose.Schema(
  {
    id: { type: String, unique: true, index: true },
    institutionId: { type: String, index: true },
    name: String,
    roles: [String],
    avatar: String,
    course: String,
    section: String,
    year: String,
    usn: String,
    origin: String,
    attendance: Number,
    marksAverage: Number,
    feeDue: Number,
    status: String,
    guardian: Object,
    timeline: [Object],
    skills: [String]
  },
  { timestamps: true }
);

export const Identity = mongoose.model("Identity", identitySchema);
