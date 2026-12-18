export type UserRole = "student" | "admin";

export interface AuthUser {
  username: string;
  displayName: string;
  role: UserRole;
}

export interface UserProfile {
  username: string;
  displayName: string;
  role: UserRole;
  isDefault?: boolean;
}
