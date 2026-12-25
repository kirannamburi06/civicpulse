import type { CivicIssue } from "./types";

export const demoIssues: CivicIssue[] = [
  {
    id: "demo-001",
    title: "Large pothole near the bus stop",
    category: "pothole",
    description: "A damaged patch is making it difficult for two-wheelers to pass safely.",
    area: "Main Road",
    distanceKm: 0.4,
    priorityScore: 76,
    supportCount: 18,
    status: "verified",
    reportedAt: "Reported 2 hours ago"
  },
  {
    id: "demo-002",
    title: "Overflowing community garbage bin",
    category: "garbage_overflow",
    description: "Waste has accumulated around the collection point.",
    area: "Market Street",
    distanceKm: 0.9,
    priorityScore: 61,
    supportCount: 11,
    status: "assigned",
    reportedAt: "Reported yesterday"
  },
  {
    id: "demo-003",
    title: "Drainage water on the road",
    category: "drainage_overflow",
    description: "Water is flowing over the footpath after recent rainfall.",
    area: "Lake View Colony",
    distanceKm: 1.3,
    priorityScore: 84,
    supportCount: 9,
    status: "under_verification",
    reportedAt: "Reported 30 minutes ago"
  }
];