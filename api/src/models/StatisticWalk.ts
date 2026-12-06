import { model, Schema } from "mongoose";

const StatisticWalkSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  amount: { type: Number, required: true, min: 1 },
  // ISO 8601 string (the GraphQL type exposes it as a String)
  createdAt: { type: String, default: () => new Date().toISOString() },
});

StatisticWalkSchema.index({ user: 1, createdAt: 1 });

export default model("StatisticWalk", StatisticWalkSchema);
