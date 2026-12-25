export type IssueCategory =
  | "pothole"
  | "damaged_road"
  | "garbage_overflow"
  | "drainage_overflow"
  | "open_manhole"
  | "other";

export type IssueStatus =
  | "submitted"
  | "under_verification"
  | "verified"
  | "assigned"
  | "in_progress"
  | "resolved"
  | "reopened";

export interface CivicIssue {
  id: string;
  title: string;
  category: IssueCategory;
  description: string;
  area: string;
  distanceKm: number;
  priorityScore: number;
  supportCount: number;
  status: IssueStatus;
  reportedAt: string;
}