# OpenCode Implementation Recipe — Node.js / MongoDB Edition

> Cricket Player Evaluation, Classification, and Auction System — Backend

---

## 1. Technology Stack Decisions

| Component           | Choice                  | Version | Reasoning                                                   |
| ------------------- | ----------------------- | ------- | ----------------------------------------------------------- |
| **Runtime**         | Node.js                 | 20 LTS  | Async I/O, large ecosystem, TypeScript support              |
| **Language**        | TypeScript              | 5.3+    | Type safety, better DX, catches errors at compile time      |
| **Web Framework**   | Express.js              | 4.18+   | Mature, flexible, massive middleware ecosystem              |
| **ODM**             | Mongoose                | 8.0+    | Schema validation, middleware hooks, type support           |
| **Database**        | MongoDB                 | 7.0+    | Document model fits player/trial structure, flexible schema |
| **Validation**      | Zod                     | 3.22+   | TypeScript-first, runtime validation, schema inference      |
| **Auth**            | jsonwebtoken + bcryptjs | latest  | JWT tokens, password hashing                                |
| **ML Integration**  | Python microservice     | —       | XGBoost requires Python; internal HTTP call                 |
| **Testing**         | Jest + Supertest        | latest  | Unit + integration + E2E API tests                          |
| **Process Manager** | PM2                     | latest  | Production process management                               |

### ML Architecture Decision

> [!IMPORTANT]
> XGBoost and SHAP are Python-native libraries with no production-grade Node.js equivalents.
> **Solution**: A small Python FastAPI microservice for ML inference only. The Node.js backend calls it internally.
> This is NOT a microservices architecture — it's a tactical integration for ML capability.

### Explicit Assumptions

- MongoDB is pre-installed and accessible (local or Atlas)
- Node.js 20+ is available
- Python 3.11+ is available (for ML service only)
- Single deployment target (local dev first)

---

## 2. Project & Folder Structure

```
cricket-auction-system/
├── package.json
├── tsconfig.json
├── .env.example
├── .eslintrc.js
├── jest.config.js
├── README.md
│
├── src/
│   ├── index.ts                         # Entry point, server startup
│   ├── app.ts                           # Express app factory
│   │
│   ├── config/
│   │   ├── index.ts                     # Config aggregator
│   │   ├── env.ts                       # Environment variables (typed)
│   │   ├── database.ts                  # MongoDB connection
│   │   └── logger.ts                    # Winston/Pino structured logging
│   │
│   ├── domain/
│   │   ├── index.ts
│   │   ├── entities/
│   │   │   ├── index.ts
│   │   │   ├── User.ts
│   │   │   ├── Player.ts
│   │   │   ├── Trial.ts
│   │   │   ├── Classification.ts
│   │   │   ├── Team.ts
│   │   │   └── Auction.ts
│   │   ├── enums/
│   │   │   ├── index.ts
│   │   │   ├── PlayerClass.ts           # A | B | C
│   │   │   ├── Role.ts                  # PLAYER | DQ | ADMIN
│   │   │   ├── PlayerType.ts            # BATTER | BOWLER | ALL_ROUNDER | WICKET_KEEPER
│   │   │   └── AuctionStatus.ts
│   │   ├── services/
│   │   │   ├── index.ts
│   │   │   ├── classificationRules.ts   # A/B/C threshold logic
│   │   │   └── auctionRules.ts          # Bid validation rules
│   │   └── errors/
│   │       ├── index.ts
│   │       └── DomainError.ts           # Domain-specific errors
│   │
│   ├── application/
│   │   ├── index.ts
│   │   ├── interfaces/
│   │   │   ├── index.ts
│   │   │   └── repositories.ts          # Repository interfaces
│   │   ├── services/
│   │   │   ├── index.ts
│   │   │   ├── UserService.ts
│   │   │   ├── PlayerService.ts
│   │   │   ├── TrialService.ts
│   │   │   ├── MetricsService.ts
│   │   │   ├── ClassificationService.ts
│   │   │   ├── MLAdvisorService.ts      # Calls Python ML service
│   │   │   ├── AuctionService.ts
│   │   │   └── TeamService.ts
│   │   └── dto/
│   │       ├── index.ts
│   │       ├── PlayerDTO.ts
│   │       ├── TrialDTO.ts
│   │       ├── ClassificationDTO.ts
│   │       └── AuctionDTO.ts
│   │
│   ├── infrastructure/
│   │   ├── index.ts
│   │   ├── database/
│   │   │   ├── index.ts
│   │   │   ├── models/
│   │   │   │   ├── index.ts
│   │   │   │   ├── UserModel.ts
│   │   │   │   ├── PlayerModel.ts
│   │   │   │   ├── TrialSessionModel.ts
│   │   │   │   ├── BattingRecordModel.ts
│   │   │   │   ├── BowlingRecordModel.ts
│   │   │   │   ├── FieldingRecordModel.ts
│   │   │   │   ├── DerivedMetricsModel.ts
│   │   │   │   ├── MLOutputModel.ts
│   │   │   │   ├── ClassificationModel.ts
│   │   │   │   ├── TeamModel.ts
│   │   │   │   ├── AuctionModel.ts
│   │   │   │   ├── AuctionListingModel.ts
│   │   │   │   ├── BidModel.ts
│   │   │   │   └── AuditLogModel.ts
│   │   │   └── repositories/
│   │   │       ├── index.ts
│   │   │       ├── BaseRepository.ts
│   │   │       ├── UserRepository.ts
│   │   │       ├── PlayerRepository.ts
│   │   │       ├── TrialRepository.ts
│   │   │       ├── MetricsRepository.ts
│   │   │       ├── MLOutputRepository.ts
│   │   │       ├── ClassificationRepository.ts
│   │   │       ├── TeamRepository.ts
│   │   │       └── AuctionRepository.ts
│   │   ├── ml/
│   │   │   ├── index.ts
│   │   │   └── MLClient.ts              # HTTP client to Python ML service
│   │   └── audit/
│   │       ├── index.ts
│   │       └── AuditLogger.ts
│   │
│   ├── api/
│   │   ├── index.ts
│   │   ├── middleware/
│   │   │   ├── index.ts
│   │   │   ├── authMiddleware.ts        # JWT validation
│   │   │   ├── rbacMiddleware.ts        # Role-based access
│   │   │   ├── auditMiddleware.ts       # Request logging
│   │   │   ├── errorHandler.ts          # Global error handler
│   │   │   └── validateRequest.ts       # Zod validation middleware
│   │   ├── routes/
│   │   │   ├── index.ts                 # Route aggregator
│   │   │   ├── authRoutes.ts
│   │   │   ├── playerRoutes.ts
│   │   │   ├── trialRoutes.ts
│   │   │   ├── metricsRoutes.ts
│   │   │   ├── mlRoutes.ts
│   │   │   ├── classificationRoutes.ts
│   │   │   ├── teamRoutes.ts
│   │   │   ├── auctionRoutes.ts
│   │   │   └── adminRoutes.ts
│   │   └── schemas/
│   │       ├── index.ts
│   │       ├── commonSchemas.ts         # Pagination, ID params
│   │       ├── authSchemas.ts
│   │       ├── playerSchemas.ts
│   │       ├── trialSchemas.ts
│   │       ├── metricsSchemas.ts
│   │       ├── mlSchemas.ts
│   │       ├── classificationSchemas.ts
│   │       ├── teamSchemas.ts
│   │       └── auctionSchemas.ts
│   │
│   └── shared/
│       ├── index.ts
│       ├── constants.ts
│       ├── utils.ts
│       └── errors/
│           ├── index.ts
│           ├── AppError.ts
│           ├── NotFoundError.ts
│           ├── ValidationError.ts
│           ├── AuthError.ts
│           └── BusinessRuleError.ts
│
├── ml-service/                          # Python ML microservice
│   ├── requirements.txt
│   ├── main.py                          # FastAPI app
│   ├── feature_engineering.py
│   ├── normalizer.py
│   ├── predictor.py
│   ├── explainer.py
│   ├── model_registry.py
│   └── models/
│       ├── registry.json
│       └── classifier_v1.0.0.pkl
│
├── tests/
│   ├── setup.ts                         # Test setup, DB connection
│   ├── fixtures/
│   │   ├── users.ts
│   │   ├── players.ts
│   │   └── trials.ts
│   ├── unit/
│   │   ├── domain/
│   │   └── application/
│   ├── integration/
│   │   └── repositories/
│   └── e2e/
│       └── api/
│
└── scripts/
    ├── seed.ts
    └── createAdmin.ts
```

---

## 3. Module-by-Module Implementation Plan

### 3.1 `config` Module

**Responsibilities**: Environment configuration, database connection, logging

**Public Interfaces**:

```typescript
// env.ts
export const config = {
  port: number;
  mongoUri: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  mlServiceUrl: string;
  nodeEnv: 'development' | 'production' | 'test';
};

// database.ts
export async function connectDatabase(): Promise<void>;
export async function disconnectDatabase(): Promise<void>;

// logger.ts
export const logger: Logger;
```

**Internal Components**:

- `dotenv` for `.env` loading
- `mongoose.connect()` with connection pooling
- `winston` or `pino` for structured JSON logs

**Data Ownership**: None (config only)

---

### 3.2 `domain` Module

**Responsibilities**: Core business types, enums, domain rules (pure TypeScript, no I/O)

**Public Interfaces**:

```typescript
// entities/Player.ts
export interface Player {
  id: string;
  fullName: string;
  playerType: PlayerType;
  battingStyle: BattingStyle;
  bowlingStyle: BowlingStyle;
  contactPhone?: string;
  contactEmail?: string;
  registeredAt: Date;
  isActive: boolean;
}

// enums/PlayerClass.ts
export enum PlayerClass {
  A = "A",
  B = "B",
  C = "C",
}

// enums/Role.ts
export enum Role {
  PLAYER = "PLAYER",
  DQ = "DQ",
  ADMIN = "ADMIN",
}

// services/classificationRules.ts
export function computeSuggestedClass(metrics: DerivedMetrics): PlayerClass;
export function validateClassificationOverride(
  current: PlayerClass,
  newClass: PlayerClass,
  justification: string,
): boolean;
```

**Data Ownership**: Defines entity interfaces; does NOT persist

---

### 3.3 `application` Module

**Responsibilities**: Use cases, orchestration, DTO transformations

**Public Interfaces**:

```typescript
// services/PlayerService.ts
export class PlayerService {
  async registerPlayer(data: CreatePlayerDTO): Promise<PlayerDTO>;
  async getPlayer(playerId: string): Promise<PlayerDTO>;
  async listPlayers(
    options: PaginationOptions,
  ): Promise<PaginatedResult<PlayerDTO>>;
  async getPlayerHistory(playerId: string): Promise<PlayerHistoryDTO>;
  async deactivatePlayer(playerId: string): Promise<void>;
}

// services/TrialService.ts
export class TrialService {
  async createTrialSession(
    playerId: string,
    data: CreateTrialSessionDTO,
  ): Promise<TrialSessionDTO>;
  async addBattingRecord(
    sessionId: string,
    data: BattingRecordDTO,
  ): Promise<void>;
  async addBowlingRecord(
    sessionId: string,
    data: BowlingRecordDTO,
  ): Promise<void>;
  async addFieldingRecord(
    sessionId: string,
    data: FieldingRecordDTO,
  ): Promise<void>;
  async voidTrial(sessionId: string, reason: string): Promise<void>;
}

// services/MetricsService.ts
export class MetricsService {
  async computePlayerMetrics(playerId: string): Promise<DerivedMetricsDTO>;
  async recomputeAllMetrics(): Promise<number>;
}

// services/MLAdvisorService.ts
export class MLAdvisorService {
  async getSuggestion(playerId: string): Promise<MLSuggestionDTO>;
}
```

**Data Ownership**: Orchestrates; delegates persistence to infrastructure

---

### 3.4 `infrastructure/database` Module

**Responsibilities**: Mongoose models, repository implementations

**Public Interfaces**:

```typescript
// models/PlayerModel.ts
export interface IPlayerDocument extends Document {
  _id: Types.ObjectId;
  fullName: string;
  playerType: PlayerType;
  // ...
}
export const PlayerModel: Model<IPlayerDocument>;

// repositories/PlayerRepository.ts
export class PlayerRepository {
  async findById(id: string): Promise<IPlayerDocument | null>;
  async create(data: Partial<IPlayerDocument>): Promise<IPlayerDocument>;
  async findAll(options: QueryOptions): Promise<IPlayerDocument[]>;
  async update(
    id: string,
    data: Partial<IPlayerDocument>,
  ): Promise<IPlayerDocument>;
}

// repositories/TrialRepository.ts
export class TrialRepository {
  async createSession(data: CreateSessionData): Promise<ITrialSessionDocument>;
  async addBattingRecord(sessionId: string, data: BattingData): Promise<void>;
  async voidSession(sessionId: string): Promise<void>;
  // NO update/delete methods for records — immutable
}
```

**Data Ownership**: Exclusive owner of MongoDB collections

---

### 3.5 `infrastructure/ml` Module

**Responsibilities**: HTTP client to Python ML service

**Public Interfaces**:

```typescript
// MLClient.ts
export class MLClient {
  async predict(
    playerId: string,
    features: FeatureVector,
  ): Promise<MLPredictionResult>;
  async getActiveModel(): Promise<ModelInfo>;
  async healthCheck(): Promise<boolean>;
}

export interface MLPredictionResult {
  suggestedClass: PlayerClass;
  confidenceScores: { A: number; B: number; C: number };
  confidenceLevel: "HIGH" | "MEDIUM" | "LOW";
  explanation: {
    topFactors: FeatureImpact[];
    summary: string;
  };
  modelVersion: string;
}
```

**Data Ownership**: None (delegates to Python service)

---

### 3.6 `infrastructure/audit` Module

**Responsibilities**: Immutable audit logging

**Public Interfaces**:

```typescript
// AuditLogger.ts
export class AuditLogger {
  async log(entry: AuditEntry): Promise<void>;
}

export interface AuditEntry {
  userId?: string;
  entityType: string;
  entityId: string;
  action: string;
  oldValue?: Record<string, unknown>;
  newValue?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}
```

**Data Ownership**: Exclusive owner of audit_logs collection

---

### 3.7 `api` Module

**Responsibilities**: HTTP layer, request/response handling, authentication

**Public Interfaces**:

```typescript
// middleware/authMiddleware.ts
export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): void;

// middleware/rbacMiddleware.ts
export function requireRole(...roles: Role[]): RequestHandler;

// middleware/validateRequest.ts
export function validate(schema: ZodSchema): RequestHandler;

// routes/playerRoutes.ts
export const playerRouter: Router;
```

**Data Ownership**: None (delegates to application layer)

---

## 4. Database Implementation Plan

### 4.1 MongoDB Schema Design

**Collection Naming**: lowercase plural (e.g., `players`, `trial_sessions`)

**Key Collections**:

```typescript
// players
{
  _id: ObjectId,
  fullName: string,
  dateOfBirth: Date,
  playerType: 'BATTER' | 'BOWLER' | 'ALL_ROUNDER' | 'WICKET_KEEPER',
  battingStyle: 'RIGHT_HAND' | 'LEFT_HAND',
  bowlingStyle: 'PACE' | 'SPIN' | 'MEDIUM' | 'NONE',
  contactPhone: string,
  contactEmail: string,
  registeredAt: Date,
  isActive: boolean
}

// trial_sessions
{
  _id: ObjectId,
  playerId: ObjectId,  // ref: players
  recordedBy: ObjectId,  // ref: users
  trialDate: Date,
  venue: string,
  notes: string,
  isVoided: boolean,  // soft delete
  createdAt: Date
}

// batting_records
{
  _id: ObjectId,
  trialSessionId: ObjectId,  // ref: trial_sessions
  ballsFaced: number,
  runsScored: number,
  fours: number,
  sixes: number,
  isOut: boolean,
  dismissalType: string | null,
  recordedAt: Date
}

// ml_classification_outputs
{
  _id: ObjectId,
  playerId: ObjectId,
  suggestedClass: 'A' | 'B' | 'C',
  confidenceA: number,
  confidenceB: number,
  confidenceC: number,
  featureVector: object,  // frozen input snapshot
  shapExplanation: object,
  modelVersion: string,
  modelName: string,
  generatedAt: Date
}

// audit_logs
{
  _id: ObjectId,
  userId: ObjectId | null,
  entityType: string,
  entityId: ObjectId,
  action: string,
  oldValue: object | null,
  newValue: object,
  ipAddress: string,
  userAgent: string,
  occurredAt: Date
}
```

### 4.2 Immutability Enforcement

**Trial Records** — Enforce at multiple levels:

| Level          | Mechanism                                                 |
| -------------- | --------------------------------------------------------- |
| **API**        | No PUT/PATCH/DELETE routes for trial records              |
| **Service**    | `TrialService` has no `updateRecord()` method             |
| **Repository** | `TrialRepository` only has `create()` and `voidSession()` |
| **Model**      | Mongoose middleware to reject updates                     |

**Mongoose Pre-Hook for Immutability**:

```typescript
// BattingRecordModel.ts
BattingRecordSchema.pre("findOneAndUpdate", function () {
  throw new Error("Batting records are immutable");
});

BattingRecordSchema.pre("updateOne", function () {
  throw new Error("Batting records are immutable");
});

BattingRecordSchema.pre("deleteOne", function () {
  throw new Error("Batting records cannot be deleted");
});
```

**Audit Logs** — Same pattern:

```typescript
AuditLogSchema.pre(
  ["findOneAndUpdate", "updateOne", "deleteOne", "findOneAndDelete"],
  function () {
    throw new Error("Audit logs are immutable");
  },
);
```

### 4.3 Indexes

```typescript
// Create in model definitions
PlayerModel.index({ fullName: "text" });
PlayerModel.index({ isActive: 1 });

TrialSessionModel.index({ playerId: 1, createdAt: -1 });
TrialSessionModel.index({ recordedBy: 1 });

ClassificationModel.index({ playerId: 1, isCurrent: 1 });

AuditLogModel.index({ entityType: 1, entityId: 1 });
AuditLogModel.index({ occurredAt: -1 });
```

### 4.4 Audit Strategy

**What to Audit**:
| Entity | Actions |
|--------|---------|
| Player | CREATE, UPDATE, DEACTIVATE |
| Trial Session | CREATE, VOID |
| Classification | CREATE |
| Auction | CREATE, UPDATE_STATUS |
| Listing | CREATE, UPDATE_STATUS |
| Bid | CREATE |
| User | CREATE, UPDATE, DEACTIVATE |

---

## 5. API Implementation Recipe

### 5.1 Order of Implementation

1. **Auth** (`authRoutes.ts`) — Login, logout, token refresh
2. **Admin/Users** (`adminRoutes.ts`) — User CRUD
3. **Players** (`playerRoutes.ts`) — Player CRUD
4. **Trials** (`trialRoutes.ts`) — Trial session + record creation
5. **Metrics** (`metricsRoutes.ts`) — Derived metrics endpoints
6. **ML** (`mlRoutes.ts`) — Classification suggestions
7. **Classification** (`classificationRoutes.ts`) — Human decisions
8. **Teams** (`teamRoutes.ts`) — Team management
9. **Auctions** (`auctionRoutes.ts`) — Auction + listing + bidding

### 5.2 Validation Strategy

**Layer 1: Zod Schemas** (request body)

```typescript
// playerSchemas.ts
export const CreatePlayerSchema = z.object({
  body: z.object({
    fullName: z.string().min(2).max(100),
    playerType: z.nativeEnum(PlayerType),
    dateOfBirth: z
      .string()
      .datetime()
      .refine(
        (d) =>
          new Date(d) < new Date(Date.now() - 10 * 365 * 24 * 60 * 60 * 1000),
        "Player must be at least 10 years old",
      ),
    battingStyle: z.nativeEnum(BattingStyle),
    bowlingStyle: z.nativeEnum(BowlingStyle),
  }),
});

// Middleware usage
router.post("/", validate(CreatePlayerSchema), playerController.create);
```

**Layer 2: Business Rules** (service layer)

```typescript
// TrialService.ts
async addBattingRecord(sessionId: string, data: BattingRecordDTO): Promise<void> {
  const session = await this.trialRepo.findSessionById(sessionId);

  if (!session) {
    throw new NotFoundError('Trial session not found');
  }
  if (session.isVoided) {
    throw new BusinessRuleError('Cannot add records to voided trial');
  }

  const hoursSinceCreation = (Date.now() - session.createdAt.getTime()) / 3600000;
  if (hoursSinceCreation > 24) {
    throw new BusinessRuleError('Cannot add records to trials older than 24 hours');
  }

  await this.trialRepo.addBattingRecord(sessionId, data);
}
```

**Layer 3: Database Constraints**

- Mongoose schema validation
- Required fields
- Enum validation
- Ref validation

### 5.3 Error Handling Philosophy

**Exception Hierarchy**:

```typescript
// shared/errors/AppError.ts
export class AppError extends Error {
  constructor(
    public statusCode: number,
    public errorCode: string,
    message: string,
  ) {
    super(message);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource not found") {
    super(404, "NOT_FOUND", message);
  }
}

export class BusinessRuleError extends AppError {
  constructor(message: string) {
    super(422, "BUSINESS_RULE_VIOLATION", message);
  }
}

export class AuthError extends AppError {
  constructor(message = "Authentication failed") {
    super(401, "AUTHENTICATION_FAILED", message);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Access denied") {
    super(403, "ACCESS_DENIED", message);
  }
}
```

**Global Error Handler**:

```typescript
// middleware/errorHandler.ts
export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.errorCode,
      message: err.message,
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
    });
    return;
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    res.status(400).json({
      error: "VALIDATION_ERROR",
      message: err.message,
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
    });
    return;
  }

  // Unknown error
  logger.error("Unhandled error", err);
  res.status(500).json({
    error: "INTERNAL_ERROR",
    message: "An unexpected error occurred",
    timestamp: new Date().toISOString(),
    path: req.originalUrl,
  });
}
```

---

## 6. ML Integration Recipe

### 6.1 Architecture

```
┌─────────────────────┐     HTTP      ┌─────────────────────┐
│   Node.js Backend   │──────────────▶│  Python ML Service  │
│   (Express.js)      │◀──────────────│  (FastAPI)          │
└─────────────────────┘               └─────────────────────┘
         │                                      │
         │                                      │
         ▼                                      ▼
    ┌─────────┐                          ┌───────────┐
    │ MongoDB │                          │ Model     │
    │         │                          │ Artifacts │
    └─────────┘                          └───────────┘
```

### 6.2 Data Flow

```
1. API Request: POST /api/v1/ml/players/:id/suggest (Admin only)
                           │
2. MLAdvisorService.getSuggestion(playerId)
                           │
3. TrialRepository.findAllForPlayer(playerId)
                           │
4. MetricsService.computeFeatures(trials) → FeatureVector
                           │
5. MLClient.predict(playerId, features)
                           │
6. HTTP POST to Python service: /predict
   Body: { player_id, features: {...} }
                           │
7. Python service returns:
   { suggested_class, confidence_scores, shap_explanation, model_version }
                           │
8. MLOutputRepository.save(prediction)
                           │
9. Return MLSuggestionDTO to API
```

### 6.3 Python ML Service Endpoints

```python
# ml-service/main.py
@app.post("/predict")
async def predict(request: PredictionRequest) -> PredictionResponse:
    features = normalizer.transform(request.features)
    prediction = predictor.predict(features)
    explanation = explainer.explain(features)
    return PredictionResponse(
        suggested_class=prediction.class_label,
        confidence_scores=prediction.probabilities,
        shap_explanation=explanation,
        model_version=model_registry.active_version
    )

@app.get("/health")
async def health():
    return {"status": "ok", "model_version": model_registry.active_version}

@app.get("/models")
async def list_models():
    return model_registry.list_all()
```

### 6.4 Versioning & Explainability

**Persisted in MongoDB**:

```typescript
{
  playerId: ObjectId,
  suggestedClass: 'B',
  confidenceA: 0.15,
  confidenceB: 0.72,
  confidenceC: 0.13,
  featureVector: {
    battingAverage: 35.2,
    battingStrikeRate: 142.5,
    bowlingEconomy: 8.2,
    // ... all 22 features (frozen snapshot)
  },
  shapExplanation: {
    topFactors: [
      { feature: 'battingStrikeRate', value: 142.5, impact: 0.23, direction: 'towards_A' },
      { feature: 'bowlingEconomy', value: 8.2, impact: -0.18, direction: 'towards_C' },
    ],
    summary: 'Strong batting but average bowling suggests B-class'
  },
  modelVersion: 'v1.0.0',
  modelName: 'player_classifier',
  generatedAt: ISODate('2026-02-05T10:00:00Z')
}
```

---

## 7. Security & Access Control Recipe

### 7.1 Authentication

**JWT Token Structure**:

```json
{
  "sub": "user_id_string",
  "email": "admin@example.com",
  "role": "ADMIN",
  "iat": 1707120000,
  "exp": 1707123456
}
```

**Implementation**:

```typescript
// middleware/authMiddleware.ts
export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    throw new AuthError("No token provided");
  }

  const token = authHeader.split(" ")[1];

  try {
    const payload = jwt.verify(token, config.jwtSecret) as JwtPayload;
    const user = await UserRepository.findById(payload.sub);

    if (!user || !user.isActive) {
      throw new AuthError("User not found or inactive");
    }

    req.user = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
    };

    next();
  } catch (err) {
    throw new AuthError("Invalid token");
  }
}
```

### 7.2 RBAC Middleware

```typescript
// middleware/rbacMiddleware.ts
export function requireRole(...allowedRoles: Role[]): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AuthError("Not authenticated");
    }

    if (!allowedRoles.includes(req.user.role as Role)) {
      throw new ForbiddenError(`Requires one of: ${allowedRoles.join(", ")}`);
    }

    next();
  };
}
```

### 7.3 Route Protection

```typescript
// trialRoutes.ts
const router = Router();

router.use(authenticate); // All trial routes require auth

router.post(
  "/",
  requireRole(Role.DQ, Role.ADMIN),
  validate(CreateTrialSessionSchema),
  trialController.createSession,
);

router.post(
  "/:id/void",
  requireRole(Role.ADMIN), // Only admin can void
  trialController.voidSession,
);
```

### 7.4 Access Matrix

| Endpoint                       | PLAYER | DQ  | ADMIN |
| ------------------------------ | ------ | --- | ----- |
| `POST /auth/login`             | ✓      | ✓   | ✓     |
| `GET /players`                 | ✗      | ✓   | ✓     |
| `POST /players`                | ✗      | ✓   | ✓     |
| `POST /trials`                 | ✗      | ✓   | ✓     |
| `POST /trials/:id/void`        | ✗      | ✗   | ✓     |
| `POST /players/:id/classify`   | ✗      | ✗   | ✓     |
| `POST /ml/players/:id/suggest` | ✗      | ✗   | ✓     |
| `GET /admin/audit-logs`        | ✗      | ✗   | ✓     |

---

## 8. Testing Strategy

### 8.1 Unit Tests

| Target                                   | What to Test                   | Why                        |
| ---------------------------------------- | ------------------------------ | -------------------------- |
| `domain/services/classificationRules.ts` | Threshold logic, edge cases    | Core business rules        |
| `domain/services/auctionRules.ts`        | Bid validation, budget math    | Financial accuracy         |
| `application/services/*`                 | Service methods (mocked repos) | Use case logic             |
| `shared/errors/*`                        | Error formatting               | Consistent error responses |

### 8.2 Integration Tests

| Target               | What to Test           | Why                  |
| -------------------- | ---------------------- | -------------------- |
| Repositories         | CRUD with real MongoDB | Query correctness    |
| Service + Repository | End-to-end flow        | Transaction handling |
| ML client            | Mock Python service    | Integration contract |

### 8.3 E2E Tests (API)

| Flow             | Endpoints                               | Why              |
| ---------------- | --------------------------------------- | ---------------- |
| Auth flow        | Login → protected route → invalid token | Security         |
| Player lifecycle | Create → trial → metrics → classify     | Full workflow    |
| Auction flow     | Create → listing → bid                  | Business process |
| RBAC             | DQ tries admin route → 403              | Access control   |

### 8.4 Test Configuration

```typescript
// tests/setup.ts
import { MongoMemoryServer } from "mongodb-memory-server";

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});
```

---

## 9. OpenCode Execution Instructions

### 9.1 Exact Order of Generation

**Phase 1: Project Setup**

```
1. package.json                          # Dependencies
2. tsconfig.json                         # TypeScript config
3. .eslintrc.js                          # Linting rules
4. jest.config.js                        # Test config
5. .env.example                          # Environment template
```

**Phase 2: Config Layer**

```
6. src/config/env.ts
7. src/config/database.ts
8. src/config/logger.ts
9. src/config/index.ts
```

**Phase 3: Shared Utilities**

```
10. src/shared/constants.ts
11. src/shared/utils.ts
12. src/shared/errors/AppError.ts
13. src/shared/errors/NotFoundError.ts
14. src/shared/errors/ValidationError.ts
15. src/shared/errors/AuthError.ts
16. src/shared/errors/BusinessRuleError.ts
17. src/shared/errors/index.ts
18. src/shared/index.ts
```

**Phase 4: Domain Layer**

```
19. src/domain/enums/PlayerClass.ts
20. src/domain/enums/Role.ts
21. src/domain/enums/PlayerType.ts
22. src/domain/enums/BattingStyle.ts
23. src/domain/enums/BowlingStyle.ts
24. src/domain/enums/AuctionStatus.ts
25. src/domain/enums/index.ts
26. src/domain/entities/User.ts
27. src/domain/entities/Player.ts
28. src/domain/entities/Trial.ts
29. src/domain/entities/Classification.ts
30. src/domain/entities/Team.ts
31. src/domain/entities/Auction.ts
32. src/domain/entities/index.ts
33. src/domain/services/classificationRules.ts
34. src/domain/services/auctionRules.ts
35. src/domain/services/index.ts
36. src/domain/errors/DomainError.ts
37. src/domain/errors/index.ts
38. src/domain/index.ts
```

**Phase 5: Infrastructure - Database Models**

```
39. src/infrastructure/database/models/UserModel.ts
40. src/infrastructure/database/models/PlayerModel.ts
41. src/infrastructure/database/models/TrialSessionModel.ts
42. src/infrastructure/database/models/BattingRecordModel.ts
43. src/infrastructure/database/models/BowlingRecordModel.ts
44. src/infrastructure/database/models/FieldingRecordModel.ts
45. src/infrastructure/database/models/DerivedMetricsModel.ts
46. src/infrastructure/database/models/MLOutputModel.ts
47. src/infrastructure/database/models/ClassificationModel.ts
48. src/infrastructure/database/models/TeamModel.ts
49. src/infrastructure/database/models/AuctionModel.ts
50. src/infrastructure/database/models/AuctionListingModel.ts
51. src/infrastructure/database/models/BidModel.ts
52. src/infrastructure/database/models/AuditLogModel.ts
53. src/infrastructure/database/models/index.ts
```

**Phase 6: Infrastructure - Repositories**

```
54. src/infrastructure/database/repositories/BaseRepository.ts
55. src/infrastructure/database/repositories/UserRepository.ts
56. src/infrastructure/database/repositories/PlayerRepository.ts
57. src/infrastructure/database/repositories/TrialRepository.ts
58. src/infrastructure/database/repositories/MetricsRepository.ts
59. src/infrastructure/database/repositories/MLOutputRepository.ts
60. src/infrastructure/database/repositories/ClassificationRepository.ts
61. src/infrastructure/database/repositories/TeamRepository.ts
62. src/infrastructure/database/repositories/AuctionRepository.ts
63. src/infrastructure/database/repositories/index.ts
64. src/infrastructure/database/index.ts
```

**Phase 7: Infrastructure - ML & Audit**

```
65. src/infrastructure/ml/MLClient.ts
66. src/infrastructure/ml/index.ts
67. src/infrastructure/audit/AuditLogger.ts
68. src/infrastructure/audit/index.ts
69. src/infrastructure/index.ts
```

**Phase 8: Application Layer**

```
70. src/application/interfaces/repositories.ts
71. src/application/interfaces/index.ts
72. src/application/dto/PlayerDTO.ts
73. src/application/dto/TrialDTO.ts
74. src/application/dto/ClassificationDTO.ts
75. src/application/dto/AuctionDTO.ts
76. src/application/dto/index.ts
77. src/application/services/UserService.ts
78. src/application/services/PlayerService.ts
79. src/application/services/TrialService.ts
80. src/application/services/MetricsService.ts
81. src/application/services/ClassificationService.ts
82. src/application/services/MLAdvisorService.ts
83. src/application/services/TeamService.ts
84. src/application/services/AuctionService.ts
85. src/application/services/index.ts
86. src/application/index.ts
```

**Phase 9: API Layer - Schemas**

```
87. src/api/schemas/commonSchemas.ts
88. src/api/schemas/authSchemas.ts
89. src/api/schemas/playerSchemas.ts
90. src/api/schemas/trialSchemas.ts
91. src/api/schemas/metricsSchemas.ts
92. src/api/schemas/mlSchemas.ts
93. src/api/schemas/classificationSchemas.ts
94. src/api/schemas/teamSchemas.ts
95. src/api/schemas/auctionSchemas.ts
96. src/api/schemas/index.ts
```

**Phase 10: API Layer - Middleware & Routes**

```
97. src/api/middleware/authMiddleware.ts
98. src/api/middleware/rbacMiddleware.ts
99. src/api/middleware/auditMiddleware.ts
100. src/api/middleware/validateRequest.ts
101. src/api/middleware/errorHandler.ts
102. src/api/middleware/index.ts
103. src/api/routes/authRoutes.ts
104. src/api/routes/playerRoutes.ts
105. src/api/routes/trialRoutes.ts
106. src/api/routes/metricsRoutes.ts
107. src/api/routes/mlRoutes.ts
108. src/api/routes/classificationRoutes.ts
109. src/api/routes/teamRoutes.ts
110. src/api/routes/auctionRoutes.ts
111. src/api/routes/adminRoutes.ts
112. src/api/routes/index.ts
113. src/api/index.ts
```

**Phase 11: App Entry Points**

```
114. src/app.ts
115. src/index.ts
```

**Phase 12: Python ML Service**

```
116. ml-service/requirements.txt
117. ml-service/feature_engineering.py
118. ml-service/normalizer.py
119. ml-service/predictor.py
120. ml-service/explainer.py
121. ml-service/model_registry.py
122. ml-service/main.py
```

**Phase 13: Scripts & Tests**

```
123. scripts/seed.ts
124. scripts/createAdmin.ts
125. tests/setup.ts
126. tests/fixtures/users.ts
127. tests/fixtures/players.ts
128. tests/unit/domain/classificationRules.test.ts
129. tests/integration/repositories/playerRepository.test.ts
130. tests/e2e/api/auth.test.ts
131. tests/e2e/api/playerLifecycle.test.ts
```

### 9.2 Validation After Generation

**Step 1: Install Dependencies**

```bash
npm install
# Verify TypeScript compiles
npm run build
```

**Step 2: Start MongoDB**

```bash
# Local MongoDB or connection string to Atlas
mongod --dbpath ./data
```

**Step 3: Set Environment**

```bash
cp .env.example .env
# Edit .env with correct values
```

**Step 4: Run Tests**

```bash
npm run test:unit          # Unit tests first
npm run test:integration   # Then integration
npm run test:e2e           # Finally E2E
```

**Step 5: Start Server**

```bash
npm run dev
# Verify health endpoint
curl http://localhost:3000/health
```

**Step 6: Start ML Service**

```bash
cd ml-service
pip install -r requirements.txt
uvicorn main:app --port 8001
# Verify health
curl http://localhost:8001/health
```

**Step 7: Smoke Test Full Flow**

```bash
# Create admin
npx ts-node scripts/createAdmin.ts

# Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"adminpass"}'

# Use token for authenticated requests
```

**Step 8: Verify Audit Logs**

```bash
# After creating a player, check MongoDB
mongosh cricket_auction --eval "db.audit_logs.find().sort({occurredAt:-1}).limit(5)"
```

---

## Questions for Clarification

None. Recipe is complete based on approved architecture with Node.js/MongoDB stack.

If ambiguity arises during implementation:

1. Follow explicit patterns in this recipe
2. Prefer stricter validation
3. Log ambiguity and continue with conservative choice
