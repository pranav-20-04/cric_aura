import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config, logger } from '../../config/index.js';
import { UserRepository, PlayerRepository } from '../../infrastructure/database/repositories/index.js';
import { auditLogger } from '../../infrastructure/audit/index.js';
import { AuthError, ConflictError } from '../../shared/errors/index.js';
import { Role, PlayerType, BattingStyle, BowlingStyle } from '../../domain/enums/index.js';
import type { AuthenticatedUser, UserPublic, CreateUserInput } from '../../domain/entities/index.js';
import { AUTH } from '../../shared/constants.js';

export interface LoginResult {
  user: UserPublic;
  token: string;
}

export interface TokenPayload {
  userId: string;
  email?: string;
  phoneNumber?: string;
  role: Role;
  playerId?: string;
}

export class AuthService {
  private userRepository: UserRepository;
  private playerRepository: PlayerRepository;

  constructor() {
    this.userRepository = new UserRepository();
    this.playerRepository = new PlayerRepository();
  }

  async register(input: CreateUserInput): Promise<UserPublic> {
    // Validate that at least email or phone number is provided
    if (!input.email && !input.phoneNumber) {
      throw new AuthError('Email or phone number is required');
    }

    // Check if email already exists
    if (input.email) {
      const existingEmail = await this.userRepository.findByEmail(input.email);
      if (existingEmail) {
        throw new ConflictError('Email already registered');
      }
    }

    // Check if phone number already exists
    if (input.phoneNumber) {
      const existingPhone = await this.userRepository.findByPhoneNumber(input.phoneNumber);
      if (existingPhone) {
        throw new ConflictError('Phone number already registered');
      }
    }

    // Hash password
    const passwordHash = await bcrypt.hash(input.password, AUTH.SALT_ROUNDS);

    // Create user
    const user = await this.userRepository.create({
      email: input.email?.toLowerCase(),
      phoneNumber: input.phoneNumber,
      passwordHash,
      role: input.role,
      fullName: input.fullName,
      isActive: true,
    });

    // If role is PLAYER, create a linked player profile
    let playerId: string | undefined;
    if (input.role === Role.PLAYER) {
      const player = await this.playerRepository.create({
        fullName: input.fullName,
        dateOfBirth: new Date(), // Default placeholder, user must update later
        playerType: PlayerType.BATTER, // Default placeholder
        battingStyle: BattingStyle.RIGHT_HAND, // Default placeholder
        bowlingStyle: BowlingStyle.NONE, // Default placeholder
        contactEmail: input.email,
        contactPhone: input.phoneNumber,
        userId: user._id,
      });
      playerId = player._id.toString();
    }

    logger.info('User registered', { userId: user._id, email: input.email, phoneNumber: input.phoneNumber });

    await auditLogger.log({
      entityType: 'User',
      entityId: user._id.toString(),
      action: 'REGISTER',
      newValue: { email: input.email, phoneNumber: input.phoneNumber, role: input.role },
    });

    return this.toUserPublic(user, playerId);
  }

  async login(identifier: string, password: string): Promise<LoginResult> {
    const user = await this.userRepository.findByIdentifier(identifier);
    
    if (!user) {
      throw new AuthError('Invalid credentials');
    }

    if (!user.isActive) {
      throw new AuthError('Account is deactivated');
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      throw new AuthError('Invalid credentials');
    }

    // Update last login
    await this.userRepository.updateLastLogin(user._id.toString());

    // Fetch playerId if user is a player
    let playerId: string | undefined;
    if (user.role === Role.PLAYER) {
      const player = await this.playerRepository.findByUserId(user._id.toString());
      playerId = player?._id.toString();
    }

    // Generate JWT
    const token = this.generateToken({
      userId: user._id.toString(),
      email: user.email,
      phoneNumber: user.phoneNumber,
      role: user.role,
      playerId,
    });

    logger.info('User logged in', { userId: user._id });

    await auditLogger.log({
      userId: user._id.toString(),
      entityType: 'User',
      entityId: user._id.toString(),
      action: 'LOGIN',
    });

    return {
      user: this.toUserPublic(user, playerId),
      token,
    };
  }

  verifyToken(token: string): AuthenticatedUser {
    try {
      const payload = jwt.verify(token, config.jwtSecret) as TokenPayload;
      
      return {
        id: payload.userId,
        email: payload.email,
        phoneNumber: payload.phoneNumber,
        role: payload.role,
        playerId: payload.playerId,
      };
    } catch (error) {
      throw new AuthError('Invalid or expired token');
    }
  }

  private generateToken(payload: TokenPayload): string {
    return jwt.sign(payload, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn as any,
    });
  }

  private toUserPublic(user: { 
    _id: { toString(): string }; 
    email?: string; 
    phoneNumber?: string;
    role: Role; 
    fullName: string; 
    isActive: boolean; 
    createdAt: Date; 
    lastLoginAt?: Date 
  }, playerId?: string): UserPublic {
    return {
      id: user._id.toString(),
      email: user.email,
      phoneNumber: user.phoneNumber,
      role: user.role,
      fullName: user.fullName,
      isActive: user.isActive,
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt,
      playerId,
    };
  }
}
