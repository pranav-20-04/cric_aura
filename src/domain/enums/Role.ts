/**
 * User roles in the system
 * PLAYER - Can view own profile (future self-service)
 * DQ - Data Quality operator, enters trial data
 * ADMIN - Full system access
 */
export enum Role {
  PLAYER = 'PLAYER',
  DQ = 'DQ',
  ADMIN = 'ADMIN',
}

export const ROLE_VALUES = Object.values(Role);

export function isValidRole(value: string): value is Role {
  return ROLE_VALUES.includes(value as Role);
}

export const ROLE_HIERARCHY: Record<Role, number> = {
  [Role.PLAYER]: 1,
  [Role.DQ]: 2,
  [Role.ADMIN]: 3,
};

export function hasHigherOrEqualRole(userRole: Role, requiredRole: Role): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
}
