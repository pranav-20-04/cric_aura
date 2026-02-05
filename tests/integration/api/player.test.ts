import request from 'supertest';
import { createApp } from '../../../src/app.js';
import { UserModel, PlayerModel } from '../../../src/infrastructure/database/models/index.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = createApp();

describe('Player API', () => {
  let adminToken: string;
  let dqToken: string;

  beforeEach(async () => {
    // Create admin user
    const adminUser = await UserModel.create({
      email: 'admin@example.com',
      passwordHash: await bcrypt.hash('password123', 12),
      role: 'ADMIN',
      fullName: 'Admin User',
      isActive: true,
    });

    adminToken = jwt.sign(
      { userId: adminUser._id.toString(), email: adminUser.email, role: 'ADMIN' },
      'test-secret-key-for-testing-only'
    );

    // Create DQ user
    const dqUser = await UserModel.create({
      email: 'dq@example.com',
      passwordHash: await bcrypt.hash('password123', 12),
      role: 'DQ',
      fullName: 'DQ User',
      isActive: true,
    });

    dqToken = jwt.sign(
      { userId: dqUser._id.toString(), email: dqUser.email, role: 'DQ' },
      'test-secret-key-for-testing-only'
    );
  });

  describe('POST /api/v1/players', () => {
    it('should create player as admin', async () => {
      const response = await request(app)
        .post('/api/v1/players')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          fullName: 'Test Player',
          dateOfBirth: '1995-05-15T00:00:00.000Z',
          playerType: 'BATTER',
          battingStyle: 'RIGHT_HAND',
          bowlingStyle: 'NONE',
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.fullName).toBe('Test Player');
      expect(response.body.data.playerType).toBe('BATTER');
    });

    it('should create player as DQ', async () => {
      const response = await request(app)
        .post('/api/v1/players')
        .set('Authorization', `Bearer ${dqToken}`)
        .send({
          fullName: 'Another Player',
          dateOfBirth: '1990-01-01T00:00:00.000Z',
          playerType: 'BOWLER',
          battingStyle: 'LEFT_HAND',
          bowlingStyle: 'PACE',
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
    });

    it('should reject without authentication', async () => {
      const response = await request(app)
        .post('/api/v1/players')
        .send({
          fullName: 'Test Player',
          dateOfBirth: '1995-05-15T00:00:00.000Z',
          playerType: 'BATTER',
          battingStyle: 'RIGHT_HAND',
          bowlingStyle: 'NONE',
        });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/v1/players', () => {
    beforeEach(async () => {
      await PlayerModel.create([
        {
          fullName: 'Player One',
          dateOfBirth: new Date('1995-01-01'),
          playerType: 'BATTER',
          battingStyle: 'RIGHT_HAND',
          bowlingStyle: 'NONE',
          isActive: true,
        },
        {
          fullName: 'Player Two',
          dateOfBirth: new Date('1990-06-15'),
          playerType: 'BOWLER',
          battingStyle: 'LEFT_HAND',
          bowlingStyle: 'SPIN',
          isActive: true,
        },
      ]);
    });

    it('should list players with authentication', async () => {
      const response = await request(app)
        .get('/api/v1/players')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.players).toHaveLength(2);
    });

    it('should filter by player type', async () => {
      const response = await request(app)
        .get('/api/v1/players?playerType=BATTER')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.players).toHaveLength(1);
      expect(response.body.data.players[0].playerType).toBe('BATTER');
    });

    it('should paginate results', async () => {
      const response = await request(app)
        .get('/api/v1/players?page=1&limit=1')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.players).toHaveLength(1);
      expect(response.body.data.total).toBe(2);
      expect(response.body.data.totalPages).toBe(2);
    });
  });

  describe('GET /api/v1/players/:id', () => {
    it('should get player by id', async () => {
      const player = await PlayerModel.create({
        fullName: 'Get Test Player',
        dateOfBirth: new Date('1995-01-01'),
        playerType: 'ALL_ROUNDER',
        battingStyle: 'RIGHT_HAND',
        bowlingStyle: 'MEDIUM',
        isActive: true,
      });

      const response = await request(app)
        .get(`/api/v1/players/${player._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.fullName).toBe('Get Test Player');
    });

    it('should return 404 for non-existent player', async () => {
      const response = await request(app)
        .get('/api/v1/players/000000000000000000000000')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(404);
    });
  });

  describe('DELETE /api/v1/players/:id', () => {
    it('should deactivate player as admin', async () => {
      const player = await PlayerModel.create({
        fullName: 'Delete Test Player',
        dateOfBirth: new Date('1995-01-01'),
        playerType: 'BATTER',
        battingStyle: 'RIGHT_HAND',
        bowlingStyle: 'NONE',
        isActive: true,
      });

      const response = await request(app)
        .delete(`/api/v1/players/${player._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.data.isActive).toBe(false);
    });

    it('should reject deactivation by DQ', async () => {
      const player = await PlayerModel.create({
        fullName: 'Delete Test Player',
        dateOfBirth: new Date('1995-01-01'),
        playerType: 'BATTER',
        battingStyle: 'RIGHT_HAND',
        bowlingStyle: 'NONE',
        isActive: true,
      });

      const response = await request(app)
        .delete(`/api/v1/players/${player._id}`)
        .set('Authorization', `Bearer ${dqToken}`);

      expect(response.status).toBe(403);
    });
  });
});
