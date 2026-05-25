export type IssueType =
  | "Fire Hazard"
  | "Blocked Escape Route"
  | "Fire Equipment Problem"
  | "Electrical / Utility Risk"
  | "Structural / Facility Damage"
  | "Suspicious / Dangerous Behaviour"
  | "Environmental / Hygiene Problem"
  | "Emergency Access Obstruction"
  | "Water Leakage / Flooding"
  | "Other";

export type BuildingIssue = {
  id: number;
  title: string;
  description: string;
  postedAt: string;
  updatedAt: string;
  issueType: IssueType;
  isSolved: boolean;
  imageUrl?: string;
  sameIssueCount: number;
};

export type TimeFilter = "all" | "7d" | "30d";
export type SolvedFilter = "all" | "open" | "solved";
export type SortFilter = "updated_desc" | "posted_desc" | "same_issue_desc";
