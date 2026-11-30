export type UserRole = "citizen" | "worker" | "admin";

export const ROLES = {
  CITIZEN: "citizen",
  WORKER: "worker",
  ADMIN: "admin",
} as const;

export function getRoleRedirectPath(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "worker":
      return "/worker";
    case "citizen":
    default:
      return "/dashboard";
  }
}
