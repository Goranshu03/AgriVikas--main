import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Weather data is now fetched on-demand by dashboard components
// This provides real-time accuracy without background syncing overhead

export default crons;
