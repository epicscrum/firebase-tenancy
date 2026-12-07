/**
 * 🏛️ CodeSentry | Team permission predicates (EPIC-TEAM-001)
 * FILEPATH: src/lib/auth/team-permissions.ts
 *
 * Pure and client-safe. A workspace OWNER carries no `team_role`; an invited
 * member carries `"user"` or `"accountant"`. Owner-only actions (banking
 * details, deleting clients, billing, the Team page) must pass
 * `isWorkspaceOwnerRole`. UI guards are a courtesy; the real enforcement is in
 * `firestore.rules` (browser writes) and the server actions (Admin SDK).
 */

/** Roles that mean "an invited team member, not the owner". */
export const TEAM_MEMBER_ROLES = ["user", "accountant", "bookkeeper"] as const;

/**
 * EPIC-COMMISSION-001: areas only the workspace owner reaches. The `bookkeeper` role has Full
 * Operational Access to everything else, but never these four.
 */
export const OWNER_ONLY_AREAS = [
  "billing",
  "team_seats",
  "banking_details",
  "workspace_deletion",
] as const;
export type OwnerOnlyArea = (typeof OWNER_ONLY_AREAS)[number];

/** `true` for the workspace owner (no `team_role`, or the explicit "owner"). */
export function isWorkspaceOwnerRole(teamRole: unknown): boolean {
  return !teamRole || teamRole === "owner";
}

/** `true` for the read-only Accountant role (EPIC-VARIOUS-002 Task 47). */
export function isAccountantRole(teamRole: unknown): boolean {
  return teamRole === "accountant";
}

/** `true` for the Full-Operational-Access Accountant / Bookkeeper role (EPIC-COMMISSION-001). */
export function isBookkeeperRole(teamRole: unknown): boolean {
  return teamRole === "bookkeeper";
}

/** `false` only for Accountants; owners, team members and bookkeepers may change data. */
export function canMutateWorkspaceData(teamRole: unknown): boolean {
  return teamRole !== "accountant";
}

/**
 * Billing, Team Seats, Banking Details and Workspace Deletion belong to the owner alone, whatever
 * the invited role. The server actions and `firestore.rules` enforce it; the UI only mirrors it.
 */
export function canAccessOwnerOnlyArea(
  teamRole: unknown,
  _area: OwnerOnlyArea
): boolean {
  return isWorkspaceOwnerRole(teamRole);
}
