import mongoose from "mongoose";

const institutionSchema = new mongoose.Schema(
  {
    id: { type: String, unique: true, index: true },
    name: String,
    type: String,
    group: String,
    domain: String,
    theme: Object,
    vocabulary: Object,
    stats: Object,
    programs: [String],
    enabledModules: [String]
  },
  { timestamps: true }
);

export const Institution = mongoose.model("Institution", institutionSchema);
