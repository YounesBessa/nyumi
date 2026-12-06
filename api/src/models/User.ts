import { InferSchemaType, model, Schema } from "mongoose";

const userSchema = new Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: { type: String, required: true },
  firstname: { type: String, required: true, trim: true },
  createdAt: { type: String, default: () => new Date().toISOString() },
  // Password recovery: only a hash of the 6-digit code is stored.
  recover: {
    type: new Schema(
      {
        codeHash: String,
        createdAt: Date,
        attempts: { type: Number, default: 0 },
      },
      { _id: false }
    ),
    default: undefined,
  },
  goals: {
    step: { type: Number, default: 0 },
    smoke: { type: Number, default: 0 },
  },
});

export type UserDoc = InferSchemaType<typeof userSchema> & { _id: unknown };

export default model("User", userSchema);
