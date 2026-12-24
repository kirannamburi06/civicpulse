export type IssueStatus =
  | "submitted"
  | "under_verification"
  | "verified"
  | "assigned"
  | "in_progress"
  | "resolution_submitted"
  | "resolved"
  | "escalated";

export interface CivicIssue {
  id: string;
  title: string;
  category: string;
  ward: string;
  department: string;
  priority: number;
  age: string;
  supportCount: number;
  status: IssueStatus;
}

export interface ApiHealth {
  status: string;
  app: string;
  environment: string;
}