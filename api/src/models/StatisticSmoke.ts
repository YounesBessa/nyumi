import { model, Schema } from "mongoose";

const StatisticSmokeSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  // ISO 8601 string (the GraphQL type exposes it as a String)
  createdAt: { type: String, default: () => new Date().toISOString() },
});

StatisticSmokeSchema.index({ user: 1, createdAt: 1 });

export default model("StatisticSmoke", StatisticSmokeSchema);
