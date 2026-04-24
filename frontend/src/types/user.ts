export type UserRole = "user" | "admin" | "verified_user";

export type User = {
  id: number;
  role: UserRole;
  fullName: string;
  email: string;
};
