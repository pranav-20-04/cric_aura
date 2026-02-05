# Cricket Player Evaluation, Classification, and Auction System

A production-grade Node.js/Express/MongoDB backend for evaluating cricket players, classifying them into tiers (A/B/C), and conducting auctions.

## 🏏 Core Features

- **Player Management**: Register and manage cricket players with detailed profiles
- **Trial Data Entry**: DQ operators manually enter batting, bowling, and fielding records
- **ML-Powered Classification**: AI suggests player classes with SHAP explanations
- **Human Decision Making**: Admins make final classification decisions (AI as decision-support only)
- **Auction System**: Teams, listings, and bidding workflow with budget management
- **Complete Audit Trail**: All actions logged immutably for compliance

## 🏗 Architecture

```
src/
├── config/           # Environment, database, logging
├── domain/           # Business logic (pure TypeScript)
│   ├── entities/     # Type definitions
│   ├── enums/        # PlayerClass, Role, Status enums
│   ├── services/     # Business rules
│   └── errors/       # Domain exceptions
├── infrastructure/   # External dependencies
│   ├── database/     # Mongoose models & repositories
│   ├── ml/           # ML service client
│   └── audit/        # Immutable audit logger
├── application/      # Use cases
│   ├── dto/          # Data transfer objects
│   └── services/     # Application services
└── presentation/     # HTTP layer
    ├── middleware/   # Auth, validation, errors
    ├── routes/       # API endpoints
    └── validation/   # Zod schemas
```

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- MongoDB 7.0+
- Python 3.11+ (for ML service)

### Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your settings
# Required: JWT_SECRET, MONGODB_URI
```

### Development

```bash
# Start MongoDB (if not running)
mongod --dbpath /path/to/data

# Seed sample data
npx ts-node scripts/seed-data.ts

# Run development server
npm run dev
```

### Production

```bash
# Build TypeScript
npm run build

# Start with PM2
pm2 start dist/server.js --name cricket-auction
```

## 📡 API Endpoints

### Authentication

- `POST /api/v1/auth/register` - Register user
- `POST /api/v1/auth/login` - Login

### Players

- `GET /api/v1/players` - List players (paginated)
- `POST /api/v1/players` - Create player (DQ/ADMIN)
- `GET /api/v1/players/:id` - Get player
- `PATCH /api/v1/players/:id` - Update player (DQ/ADMIN)
- `DELETE /api/v1/players/:id` - Deactivate player (ADMIN)

### Trials

- `POST /api/v1/trials` - Create trial session (DQ)
- `POST /api/v1/trials/:id/batting` - Add batting record
- `POST /api/v1/trials/:id/bowling` - Add bowling record
- `POST /api/v1/trials/:id/fielding` - Add fielding record

### ML & Classification

- `GET /api/v1/ml/player/:id/suggest` - Get ML suggestion (ADMIN)
- `POST /api/v1/classifications` - Create classification (ADMIN)
- `GET /api/v1/classifications/player/:id` - Get current class

### Auctions

- `POST /api/v1/auctions` - Create auction (ADMIN)
- `POST /api/v1/auctions/listings` - Add player to auction
- `POST /api/v1/auctions/bids` - Place bid

## 🔐 Roles

| Role   | Permissions                            |
| ------ | -------------------------------------- |
| PLAYER | View own profile                       |
| DQ     | Manage players, enter trial data       |
| ADMIN  | Full access, classify, manage auctions |

## 🧪 Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test file
npm test -- tests/unit/domain/rules.test.ts
```

## 📁 Key Design Decisions

1. **Immutable Trial Records**: Once entered, trial data cannot be modified/deleted
2. **AI as Decision-Support**: ML suggests classifications, humans decide
3. **Exactly 3 Classes**: A, B, C - no intermediate tiers
4. **Audit Everything**: Complete audit trail for compliance
5. **Soft Deletes**: Players and trials use isActive/isVoided flags

## 🐍 ML Service

The ML service runs separately as a Python FastAPI application:

```bash
cd ml-service
pip install -r requirements.txt
uvicorn main:app --port 8001
```

## 📜 License

MIT
