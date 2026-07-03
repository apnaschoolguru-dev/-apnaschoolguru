import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    id: { type: String, unique: true, index: true },
    name: String,
    email: { type: String, unique: true, index: true },
    passwordHash: String,
    identityId: String,
    childIdentityIds: [String],
    memberships: [
      {
        institutionId: String,
        role: String
      }
    ]
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
