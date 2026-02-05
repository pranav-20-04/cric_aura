import { Role } from '../enums/index.js';

/**
 * User entity interface
 * Represents system users (DQ operators, Admins)
 */
export interface User {
  id: string;
  email?: string;
  phoneNumber?: string;
  passwordHash: string;
  role: Role;
  fullName: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}

/**
 * User without sensitive data (for API responses)
 */
export interface UserPublic {
  id: string;
  email?: string;
  phoneNumber?: string;
  role: Role;
  fullName: string;
  isActive: boolean;
  createdAt: Date;
  playerId?: string;
  lastLoginAt?: Date;
}

/**
 * Input for creating a new user
 */
export interface CreateUserInput {
  email?: string;
  phoneNumber?: string;
  password: string;
  role: Role;
  fullName: string;
}

/**
 * Input for updating a user
 */
export interface UpdateUserInput {
  email?: string;
  phoneNumber?: string;
  role?: Role;
  fullName?: string;
  isActive?: boolean;
}

/**
 * Authenticated user payload (from JWT)
 */
export interface AuthenticatedUser {
  id: string;
  email?: string;
  phoneNumber?: string;
  role: Role;
  playerId?: string;
}
