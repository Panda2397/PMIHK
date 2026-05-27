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
  isAnonymous: boolean;
  authorName: string;
  followUpIssues: BuildingIssue[];
  myConfirmation: boolean;
  urgency: "Low" | "Medium" | "High";
  isSolved: boolean;
  block?: {
    id: number;
    name: string;
  };
  imageUrl?: string;
  sameIssueCount: number;
};

type LinkedIssue = {
  id: number;
  title: string;
  issueType: IssueType;
  isSolved: boolean;
  postedAt: string;
};

export type TimeFilter = "all" | "7d" | "30d";
export type SolvedFilter = "all" | "open" | "solved";
export type SortFilter = "updated_desc" | "posted_desc" | "same_issue_desc";
