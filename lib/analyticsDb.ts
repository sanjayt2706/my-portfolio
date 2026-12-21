import "server-only";
import mongoose, { Schema } from "mongoose";
import { EVENTS, SOURCES } from "./analytics";

const schema = new Schema({
  _id: { type: String, required: true },
  visitor: { type: String, required: true },
  session: { type: String, required: true },
  event: { type: String, enum: EVENTS, required: true },
  path: { type: String, required: true },
  source: { type: String, enum: SOURCES, required: true },
  country: { type: String, required: true },
  device: { type: String, required: true },
  createdAt: { type: Date, required: true, default: Date.now },
}, { versionKey: false, collection: "portfolio_analytics" });
// Automatic expiration: raw analytics are never retained indefinitely.
schema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });
export const Analytics = mongoose.models.PortfolioAnalyticsEvent ?? mongoose.model("PortfolioAnalyticsEvent", schema);
