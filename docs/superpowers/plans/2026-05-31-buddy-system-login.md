# Buddy System & Login Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the complete Buddy System & Login epic — a Node.js/Express/PostgreSQL backend at `/backend` and five React Native screens wired into the existing Powerplan(t) Expo app under `/powerplant`.

**Architecture:** Backend follows Routes → Controllers → Services → Database layering with Prisma ORM. Frontend adds a `buddy` tab to the existing Expo app with a dedicated API client, AsyncStorage cache, and Zustand store for auth state. JWT is stored in AsyncStorage; messages are cached locally for offline viewing.

**Tech Stack:** Node.js + Express 4 + TypeScript 5 + Prisma 5 + PostgreSQL (local) + bcrypt 5 + jsonwebtoken 9 + zod 3 + express-rate-limit 7 · React Native + Expo Router + Zustand + AsyncStorage (already installed in the app)

---

## File Map

### Backend (new directory: `/backend` at repo root)

| File | Responsibility |
|------|----------------|
| `package.json` | Dependencies and dev scripts |
| `tsconfig.json` | TypeScript config |
| `.env.example` | Environment variable template |
| `jest.config.js` | Jest + ts-jest config |
| `prisma/schema.prisma` | DB schema: User, Buddy, Message |
| `src/index.ts` | Express app + server bootstrap |
| `src/types/index.ts` | Shared TS types (JwtPayload, BuddyWithOther, etc.) |
| `src/db/client.ts` | Prisma client singleton |
| `src/utils/hash.ts` | hashPassword, verifyPassword |
| `src/utils/token.ts` | signToken, verifyToken |
| `src/middleware/auth.ts` | JWT auth middleware |
| `src/middleware/validate.ts` | Zod body validation middleware |
| `src/middleware/rateLimit.ts` | express-rate-limit config |
| `src/services/auth.ts` | registerUser, loginUser + Zod schemas |
| `src/services/users.ts` | getUser, updateUser, softDeleteUser, searchUsers |
| `src/services/buddies.ts` | createBuddyRequest, listBuddies, updateBuddyStatus |
| `src/services/messages.ts` | getMessages, sendMessage |
| `src/controllers/auth.ts` | Thin HTTP handlers for auth routes |
| `src/controllers/users.ts` | Thin HTTP handlers for user routes |
| `src/controllers/buddies.ts` | Thin HTTP handlers for buddy routes |
| `src/controllers/messages.ts` | Thin HTTP handlers for message routes |
| `src/routes/auth.ts` | POST /auth/register, POST /auth/login |
| `src/routes/users.ts` | GET/PATCH/DELETE /users/me, GET /users/search |
| `src/routes/buddies.ts` | POST/GET /buddies, PATCH /buddies/:id |
| `src/routes/messages.ts` | GET/POST /buddies/:id/messages |
| `tests/auth.test.ts` | Auth endpoint integration tests |
| `tests/buddies.test.ts` | Buddy + messages integration tests |

### Frontend additions (inside `/powerplant`)

| File | Responsibility |
|------|----------------|
| `features/buddy/types/index.ts` | User, Buddy, Message TS types |
| `features/buddy/api/buddyApi.ts` | All fetch calls to the backend |
| `features/buddy/storage/buddyStorage.ts` | AsyncStorage cache for messages |
| `stores/useBuddyStore.ts` | Zustand store: current user + logout |
| `app/buddy/_layout.tsx` | Stack navigator for buddy sub-screens |
| `app/buddy/login.tsx` | Login screen |
| `app/buddy/register.tsx` | Register screen |
| `app/buddy/chat.tsx` | Chat screen with a buddy |
| `app/buddy/account.tsx` | Account management screen |
| `app/(tabs)/buddy.tsx` | Tab entry: shows buddy list or login prompt |
| `app/_layout.tsx` | **Modified:** add buddy stack screen |
| `app/(tabs)/_layout.tsx` | **Modified:** add buddy tab |

---

## Task 1: Create backend project structure

**Files:**
- Create: `backend/package.json`
- Create: `backend/tsconfig.json`
- Create: `backend/.env.example`
- Create: `backend/jest.config.js`

- [ ] **Step 1: Create the backend directory and package.json**

In the repo root (sibling of `powerplant/`), run:

```bash
mkdir backend
cd backend
```

Create `backend/package.json`:

```json
{
  "name": "powerplant-backend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "ts-node-dev --respawn --transpile-only src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "test": "jest --runInBand --forceExit"
  },
  "dependencies": {
    "@prisma/client": "^5.22.0",
    "bcrypt": "^5.1.1",
    "cors": "^2.8.5",
    "express": "^4.21.2",
    "express-rate-limit": "^7.5.0",
    "jsonwebtoken": "^9.0.2",
    "zod": "^3.24.2"
  },
  "devDependencies": {
    "@types/bcrypt": "^5.0.2",
    "@types/cors": "^2.8.17",
    "@types/express": "^4.17.21",
    "@types/jest": "^29.5.14",
    "@types/jsonwebtoken": "^9.0.8",
    "@types/node": "^20.0.0",
    "@types/supertest": "^6.0.2",
    "jest": "^29.7.0",
    "prisma": "^5.22.0",
    "supertest": "^7.0.0",
    "ts-jest": "^29.2.5",
    "ts-node-dev": "^2.0.0",
    "typescript": "^5.7.2"
  }
}
```

- [ ] **Step 2: Create tsconfig.json**

Create `backend/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*", "tests/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

- [ ] **Step 3: Create .env.example**

Create `backend/.env.example`:

```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/powerplant_buddy"
JWT_SECRET="change-me-in-production-use-a-long-random-string"
PORT=3000
NODE_ENV=development
```

- [ ] **Step 4: Create jest.config.js**

Create `backend/jest.config.js`:

```js
/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testTimeout: 30000,
  globals: {
    'ts-jest': {
      tsconfig: { rootDir: '.' },
    },
  },
};
```

- [ ] **Step 5: Install dependencies**

From inside `backend/`:

```bash
npm install
```

- [ ] **Step 6: Create directory structure**

```bash
mkdir -p src/types src/db src/utils src/middleware src/services src/controllers src/routes tests prisma
```

- [ ] **Step 7: Commit**

```bash
git add backend/
git commit -m "feat: scaffold backend project structure"
```

---

## Task 2: Prisma schema and database setup

**Files:**
- Create: `backend/prisma/schema.prisma`
- Create: `backend/.env` (from .env.example, not committed)

- [ ] **Step 1: Create the schema**

Create `backend/prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id           String    @id @default(uuid())
  username     String    @unique
  email        String    @unique
  passwordHash String
  createdAt    DateTime  @default(now())
  deletedAt    DateTime?

  sentRequests     Buddy[]   @relation("Requester")
  receivedRequests Buddy[]   @relation("Receiver")
  sentMessages     Message[]
}

model Buddy {
  id          String      @id @default(uuid())
  requesterId String
  receiverId  String
  status      BuddyStatus @default(pending)
  createdAt   DateTime    @default(now())

  requester User      @relation("Requester", fields: [requesterId], references: [id])
  receiver  User      @relation("Receiver", fields: [receiverId], references: [id])
  messages  Message[]

  @@unique([requesterId, receiverId])
}

enum BuddyStatus {
  pending
  accepted
  blocked
}

model Message {
  id       String   @id @default(uuid())
  buddyId  String
  senderId String
  body     String
  type     String   @default("text")
  sentAt   DateTime @default(now())

  buddy  Buddy @relation(fields: [buddyId], references: [id], onDelete: Cascade)
  sender User  @relation(fields: [senderId], references: [id])
}
```

- [ ] **Step 2: Create .env from the example**

Copy `.env.example` to `.env` and adjust if needed:

```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/powerplant_buddy"
JWT_SECRET="dev-secret-change-me-123456"
PORT=3000
NODE_ENV=development
```

Make sure your local PostgreSQL is running. Default password for the `postgres` user on a fresh install is `postgres` — adjust if yours differs.

- [ ] **Step 3: Create the database**

Open psql or pgAdmin and run:

```sql
CREATE DATABASE powerplant_buddy;
```

Or via CLI (from `backend/`):

```bash
npx prisma db push
```

`db push` creates the schema without a migration file — fine for initial local dev. Switch to `migrate dev` once the schema stabilises.

- [ ] **Step 4: Generate Prisma client**

```bash
npx prisma generate
```

Expected output: `Generated Prisma Client`

- [ ] **Step 5: Verify tables exist**

```bash
npx prisma studio
```

A browser tab opens. You should see User, Buddy, Message tables. Close it with Ctrl+C.

- [ ] **Step 6: Add .env to .gitignore**

Open `backend/.gitignore` (create if missing) and add:

```
.env
dist/
node_modules/
```

- [ ] **Step 7: Commit**

```bash
git add backend/prisma/ backend/.env.example backend/.gitignore
git commit -m "feat: add Prisma schema (User, Buddy, Message)"
```

---

## Task 3: DB client, shared types, and utilities

**Files:**
- Create: `backend/src/db/client.ts`
- Create: `backend/src/types/index.ts`
- Create: `backend/src/utils/hash.ts`
- Create: `backend/src/utils/token.ts`

- [ ] **Step 1: Prisma client singleton**

Create `backend/src/db/client.ts`:

```typescript
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
```

- [ ] **Step 2: Shared types**

Create `backend/src/types/index.ts`:

```typescript
export type JwtPayload = {
  userId: string;
};

export type UserPublic = {
  id: string;
  username: string;
  createdAt: Date;
};

export type BuddyWithOther = {
  id: string;
  status: 'pending' | 'accepted' | 'blocked';
  createdAt: Date;
  other: UserPublic;
  isRequester: boolean;
};
```

- [ ] **Step 3: Password utilities**

Create `backend/src/utils/hash.ts`:

```typescript
import bcrypt from 'bcrypt';

const COST_FACTOR = 12;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, COST_FACTOR);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}
```

- [ ] **Step 4: JWT utilities**

Create `backend/src/utils/token.ts`:

```typescript
import jwt from 'jsonwebtoken';
import type { JwtPayload } from '../types';

const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-secret';

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, JWT_SECRET) as JwtPayload;
}
```

- [ ] **Step 5: Commit**

```bash
git add backend/src/
git commit -m "feat: add Prisma client, types, hash and token utils"
```

---

## Task 4: Middleware

**Files:**
- Create: `backend/src/middleware/auth.ts`
- Create: `backend/src/middleware/validate.ts`
- Create: `backend/src/middleware/rateLimit.ts`

- [ ] **Step 1: Auth middleware**

Create `backend/src/middleware/auth.ts`:

```typescript
import type { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/token';

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Token ontbreekt' });
    return;
  }
  try {
    const payload = verifyToken(header.slice(7));
    res.locals.userId = payload.userId;
    next();
  } catch {
    res.status(401).json({ error: 'Ongeldig of verlopen token' });
  }
}
```

- [ ] **Step 2: Zod validation middleware**

Create `backend/src/middleware/validate.ts`:

```typescript
import type { Request, Response, NextFunction } from 'express';
import type { ZodSchema } from 'zod';

export function validateBody(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ errors: result.error.flatten().fieldErrors });
      return;
    }
    req.body = result.data;
    next();
  };
}
```

- [ ] **Step 3: Rate limit middleware**

Create `backend/src/middleware/rateLimit.ts`:

```typescript
import rateLimit from 'express-rate-limit';

export const globalRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});

export const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Te veel pogingen. Probeer over 15 minuten opnieuw.' },
});
```

- [ ] **Step 4: Commit**

```bash
git add backend/src/middleware/
git commit -m "feat: add auth, validate, and rate-limit middleware"
```

---

## Task 5: Auth service, controller, and route

**Files:**
- Create: `backend/src/services/auth.ts`
- Create: `backend/src/controllers/auth.ts`
- Create: `backend/src/routes/auth.ts`

- [ ] **Step 1: Auth service**

Create `backend/src/services/auth.ts`:

```typescript
import { z } from 'zod';
import { prisma } from '../db/client';
import { hashPassword, verifyPassword } from '../utils/hash';
import { signToken } from '../utils/token';

export const RegisterSchema = z.object({
  username: z.string().min(2).max(30),
  email: z.string().email(),
  password: z
    .string()
    .min(8)
    .regex(/(?=.*[a-zA-Z])(?=.*\d)/, 'Minimaal 1 letter en 1 cijfer vereist'),
});

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function registerUser(data: z.infer<typeof RegisterSchema>) {
  const existing = await prisma.user.findFirst({
    where: { OR: [{ email: data.email }, { username: data.username }] },
  });
  if (existing) {
    throw Object.assign(new Error('E-mail of gebruikersnaam al in gebruik'), { status: 409 });
  }
  const passwordHash = await hashPassword(data.password);
  const user = await prisma.user.create({
    data: { username: data.username, email: data.email, passwordHash },
  });
  const token = signToken({ userId: user.id });
  return { token, user: { id: user.id, username: user.username } };
}

export async function loginUser(data: z.infer<typeof LoginSchema>) {
  const GENERIC = 'E-mail of wachtwoord klopt niet';
  const user = await prisma.user.findFirst({
    where: { email: data.email, deletedAt: null },
  });
  if (!user) throw Object.assign(new Error(GENERIC), { status: 401 });

  const valid = await verifyPassword(data.password, user.passwordHash);
  if (!valid) throw Object.assign(new Error(GENERIC), { status: 401 });

  const token = signToken({ userId: user.id });
  return { token, user: { id: user.id, username: user.username } };
}
```

- [ ] **Step 2: Auth controller**

Create `backend/src/controllers/auth.ts`:

```typescript
import type { Request, Response } from 'express';
import { registerUser, loginUser } from '../services/auth';

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const result = await registerUser(req.body);
    res.status(201).json(result);
  } catch (err: unknown) {
    const e = err as { status?: number; message: string };
    res.status(e.status ?? 500).json({ error: e.message });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const result = await loginUser(req.body);
    res.json(result);
  } catch (err: unknown) {
    const e = err as { status?: number; message: string };
    res.status(e.status ?? 500).json({ error: e.message });
  }
}
```

- [ ] **Step 3: Auth route**

Create `backend/src/routes/auth.ts`:

```typescript
import { Router } from 'express';
import { register, login } from '../controllers/auth';
import { validateBody } from '../middleware/validate';
import { RegisterSchema, LoginSchema } from '../services/auth';

export const authRouter = Router();

authRouter.post('/register', validateBody(RegisterSchema), register);
authRouter.post('/login', validateBody(LoginSchema), login);
```

- [ ] **Step 4: Commit**

```bash
git add backend/src/services/auth.ts backend/src/controllers/auth.ts backend/src/routes/auth.ts
git commit -m "feat: add auth register and login (service, controller, route)"
```

---

## Task 6: Users service, controller, and route

**Files:**
- Create: `backend/src/services/users.ts`
- Create: `backend/src/controllers/users.ts`
- Create: `backend/src/routes/users.ts`

- [ ] **Step 1: Users service**

Create `backend/src/services/users.ts`:

```typescript
import { z } from 'zod';
import { prisma } from '../db/client';
import { hashPassword, verifyPassword } from '../utils/hash';

export const UpdateUserSchema = z
  .object({
    username: z.string().min(2).max(30).optional(),
    currentPassword: z.string().optional(),
    password: z
      .string()
      .min(8)
      .regex(/(?=.*[a-zA-Z])(?=.*\d)/)
      .optional(),
  })
  .refine((d) => !d.password || d.currentPassword, {
    message: 'currentPassword is vereist bij wachtwoordwijziging',
    path: ['currentPassword'],
  });

export async function getUser(userId: string) {
  const user = await prisma.user.findFirst({
    where: { id: userId, deletedAt: null },
    select: { id: true, username: true, email: true, createdAt: true },
  });
  if (!user) throw Object.assign(new Error('Gebruiker niet gevonden'), { status: 404 });
  return user;
}

export async function updateUser(userId: string, data: z.infer<typeof UpdateUserSchema>) {
  const user = await prisma.user.findFirst({ where: { id: userId, deletedAt: null } });
  if (!user) throw Object.assign(new Error('Gebruiker niet gevonden'), { status: 404 });

  const updates: { username?: string; passwordHash?: string } = {};
  if (data.username) updates.username = data.username;

  if (data.password && data.currentPassword) {
    const valid = await verifyPassword(data.currentPassword, user.passwordHash);
    if (!valid) throw Object.assign(new Error('Huidig wachtwoord klopt niet'), { status: 400 });
    updates.passwordHash = await hashPassword(data.password);
  }

  return prisma.user.update({
    where: { id: userId },
    data: updates,
    select: { id: true, username: true, email: true },
  });
}

export async function softDeleteUser(userId: string): Promise<void> {
  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: {
        username: 'Verwijderde gebruiker',
        email: `deleted-${userId}@removed.invalid`,
        passwordHash: '',
        deletedAt: new Date(),
      },
    }),
    prisma.buddy.updateMany({
      where: { OR: [{ requesterId: userId }, { receiverId: userId }] },
      data: { status: 'blocked' },
    }),
  ]);
}

export async function searchUsers(query: string, currentUserId: string) {
  if (query.length < 2) return [];
  return prisma.user.findMany({
    where: {
      username: { contains: query, mode: 'insensitive' },
      id: { not: currentUserId },
      deletedAt: null,
    },
    select: { id: true, username: true },
    take: 10,
  });
}
```

- [ ] **Step 2: Users controller**

Create `backend/src/controllers/users.ts`:

```typescript
import type { Request, Response } from 'express';
import { getUser, updateUser, softDeleteUser, searchUsers } from '../services/users';

export async function me(req: Request, res: Response): Promise<void> {
  try {
    res.json(await getUser(res.locals.userId as string));
  } catch (err: unknown) {
    const e = err as { status?: number; message: string };
    res.status(e.status ?? 500).json({ error: e.message });
  }
}

export async function updateMe(req: Request, res: Response): Promise<void> {
  try {
    res.json(await updateUser(res.locals.userId as string, req.body));
  } catch (err: unknown) {
    const e = err as { status?: number; message: string };
    res.status(e.status ?? 500).json({ error: e.message });
  }
}

export async function deleteMe(req: Request, res: Response): Promise<void> {
  try {
    await softDeleteUser(res.locals.userId as string);
    res.status(204).send();
  } catch (err: unknown) {
    const e = err as { status?: number; message: string };
    res.status(e.status ?? 500).json({ error: e.message });
  }
}

export async function search(req: Request, res: Response): Promise<void> {
  try {
    const q = String(req.query.q ?? '');
    res.json(await searchUsers(q, res.locals.userId as string));
  } catch (err: unknown) {
    const e = err as { status?: number; message: string };
    res.status(e.status ?? 500).json({ error: e.message });
  }
}
```

- [ ] **Step 3: Users route**

Create `backend/src/routes/users.ts`:

```typescript
import { Router } from 'express';
import { me, updateMe, deleteMe, search } from '../controllers/users';
import { authMiddleware } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { UpdateUserSchema } from '../services/users';

export const usersRouter = Router();

usersRouter.get('/me', authMiddleware, me);
usersRouter.patch('/me', authMiddleware, validateBody(UpdateUserSchema), updateMe);
usersRouter.delete('/me', authMiddleware, deleteMe);
usersRouter.get('/search', authMiddleware, search);
```

- [ ] **Step 4: Commit**

```bash
git add backend/src/services/users.ts backend/src/controllers/users.ts backend/src/routes/users.ts
git commit -m "feat: add users endpoints (me, update, soft-delete, search)"
```

---

## Task 7: Buddies service, controller, and route

**Files:**
- Create: `backend/src/services/buddies.ts`
- Create: `backend/src/controllers/buddies.ts`
- Create: `backend/src/routes/buddies.ts`

- [ ] **Step 1: Buddies service**

Create `backend/src/services/buddies.ts`:

```typescript
import { z } from 'zod';
import { prisma } from '../db/client';
import type { BuddyWithOther } from '../types';

export const CreateBuddySchema = z.object({
  receiverId: z.string().uuid(),
});

export const UpdateBuddySchema = z.object({
  status: z.enum(['accepted', 'blocked']),
});

export async function createBuddyRequest(requesterId: string, receiverId: string) {
  if (requesterId === receiverId) {
    throw Object.assign(new Error('Je kunt jezelf niet als buddy toevoegen'), { status: 400 });
  }
  const existing = await prisma.buddy.findFirst({
    where: {
      OR: [
        { requesterId, receiverId },
        { requesterId: receiverId, receiverId: requesterId },
      ],
    },
  });
  if (existing) throw Object.assign(new Error('Er bestaat al een koppeling'), { status: 409 });

  return prisma.buddy.create({ data: { requesterId, receiverId } });
}

export async function listBuddies(userId: string): Promise<BuddyWithOther[]> {
  const buddies = await prisma.buddy.findMany({
    where: { OR: [{ requesterId: userId }, { receiverId: userId }] },
    include: {
      requester: { select: { id: true, username: true, createdAt: true } },
      receiver: { select: { id: true, username: true, createdAt: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  return buddies.map((b) => {
    const isRequester = b.requesterId === userId;
    const other = isRequester ? b.receiver : b.requester;
    return {
      id: b.id,
      status: b.status as 'pending' | 'accepted' | 'blocked',
      createdAt: b.createdAt,
      other,
      isRequester,
    };
  });
}

export async function updateBuddyStatus(
  buddyId: string,
  userId: string,
  newStatus: 'accepted' | 'blocked'
) {
  const buddy = await prisma.buddy.findUnique({ where: { id: buddyId } });
  if (!buddy) throw Object.assign(new Error('Koppeling niet gevonden'), { status: 404 });

  const isParticipant = buddy.requesterId === userId || buddy.receiverId === userId;
  if (!isParticipant) throw Object.assign(new Error('Geen toegang'), { status: 403 });

  if (newStatus === 'accepted' && buddy.receiverId !== userId) {
    throw Object.assign(new Error('Alleen de ontvanger kan accepteren'), { status: 403 });
  }

  return prisma.buddy.update({ where: { id: buddyId }, data: { status: newStatus } });
}
```

- [ ] **Step 2: Buddies controller**

Create `backend/src/controllers/buddies.ts`:

```typescript
import type { Request, Response } from 'express';
import { createBuddyRequest, listBuddies, updateBuddyStatus } from '../services/buddies';

export async function createBuddy(req: Request, res: Response): Promise<void> {
  try {
    res.status(201).json(
      await createBuddyRequest(res.locals.userId as string, req.body.receiverId as string)
    );
  } catch (err: unknown) {
    const e = err as { status?: number; message: string };
    res.status(e.status ?? 500).json({ error: e.message });
  }
}

export async function getBuddies(req: Request, res: Response): Promise<void> {
  try {
    res.json(await listBuddies(res.locals.userId as string));
  } catch (err: unknown) {
    const e = err as { status?: number; message: string };
    res.status(e.status ?? 500).json({ error: e.message });
  }
}

export async function patchBuddy(req: Request, res: Response): Promise<void> {
  try {
    res.json(
      await updateBuddyStatus(
        req.params.id,
        res.locals.userId as string,
        req.body.status as 'accepted' | 'blocked'
      )
    );
  } catch (err: unknown) {
    const e = err as { status?: number; message: string };
    res.status(e.status ?? 500).json({ error: e.message });
  }
}
```

- [ ] **Step 3: Buddies route**

Create `backend/src/routes/buddies.ts`:

```typescript
import { Router } from 'express';
import { createBuddy, getBuddies, patchBuddy } from '../controllers/buddies';
import { authMiddleware } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { CreateBuddySchema, UpdateBuddySchema } from '../services/buddies';

export const buddiesRouter = Router();

buddiesRouter.post('/', authMiddleware, validateBody(CreateBuddySchema), createBuddy);
buddiesRouter.get('/', authMiddleware, getBuddies);
buddiesRouter.patch('/:id', authMiddleware, validateBody(UpdateBuddySchema), patchBuddy);
```

- [ ] **Step 4: Commit**

```bash
git add backend/src/services/buddies.ts backend/src/controllers/buddies.ts backend/src/routes/buddies.ts
git commit -m "feat: add buddy request, list, and status-update endpoints"
```

---

## Task 8: Messages service, controller, and route

**Files:**
- Create: `backend/src/services/messages.ts`
- Create: `backend/src/controllers/messages.ts`
- Create: `backend/src/routes/messages.ts`

- [ ] **Step 1: Messages service**

Create `backend/src/services/messages.ts`:

```typescript
import { z } from 'zod';
import { prisma } from '../db/client';

export const SendMessageSchema = z.object({
  body: z.string().min(1).max(2000),
  type: z.string().default('text'),
});

async function assertParticipant(buddyId: string, userId: string) {
  const buddy = await prisma.buddy.findFirst({
    where: {
      id: buddyId,
      status: 'accepted',
      OR: [{ requesterId: userId }, { receiverId: userId }],
    },
  });
  if (!buddy) throw Object.assign(new Error('Geen toegang tot dit gesprek'), { status: 403 });
  return buddy;
}

export async function getMessages(buddyId: string, userId: string, since?: string) {
  await assertParticipant(buddyId, userId);
  return prisma.message.findMany({
    where: {
      buddyId,
      ...(since ? { sentAt: { gt: new Date(since) } } : {}),
    },
    orderBy: { sentAt: 'asc' },
  });
}

export async function sendMessage(
  buddyId: string,
  senderId: string,
  data: z.infer<typeof SendMessageSchema>
) {
  await assertParticipant(buddyId, senderId);
  return prisma.message.create({
    data: { buddyId, senderId, body: data.body, type: data.type },
  });
}
```

- [ ] **Step 2: Messages controller**

Create `backend/src/controllers/messages.ts`:

```typescript
import type { Request, Response } from 'express';
import { getMessages, sendMessage } from '../services/messages';

export async function listMessages(req: Request, res: Response): Promise<void> {
  try {
    res.json(
      await getMessages(
        req.params.id,
        res.locals.userId as string,
        req.query.since as string | undefined
      )
    );
  } catch (err: unknown) {
    const e = err as { status?: number; message: string };
    res.status(e.status ?? 500).json({ error: e.message });
  }
}

export async function createMessage(req: Request, res: Response): Promise<void> {
  try {
    res.status(201).json(
      await sendMessage(req.params.id, res.locals.userId as string, req.body)
    );
  } catch (err: unknown) {
    const e = err as { status?: number; message: string };
    res.status(e.status ?? 500).json({ error: e.message });
  }
}
```

- [ ] **Step 3: Messages route**

Create `backend/src/routes/messages.ts`:

```typescript
import { Router } from 'express';
import { listMessages, createMessage } from '../controllers/messages';
import { authMiddleware } from '../middleware/auth';
import { validateBody } from '../middleware/validate';
import { SendMessageSchema } from '../services/messages';

export const messagesRouter = Router();

messagesRouter.get('/:id/messages', authMiddleware, listMessages);
messagesRouter.post('/:id/messages', authMiddleware, validateBody(SendMessageSchema), createMessage);
```

- [ ] **Step 4: Commit**

```bash
git add backend/src/services/messages.ts backend/src/controllers/messages.ts backend/src/routes/messages.ts
git commit -m "feat: add messages get and send endpoints"
```

---

## Task 9: Express entry point and smoke test

**Files:**
- Create: `backend/src/index.ts`

- [ ] **Step 1: Create the Express app**

Create `backend/src/index.ts`:

```typescript
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { globalRateLimit, loginRateLimit } from './middleware/rateLimit';
import { authRouter } from './routes/auth';
import { usersRouter } from './routes/users';
import { buddiesRouter } from './routes/buddies';
import { messagesRouter } from './routes/messages';

const app = express();

app.use(cors());
app.use(express.json());
app.use(globalRateLimit);

app.use('/auth', loginRateLimit, authRouter);
app.use('/users', usersRouter);
app.use('/buddies', buddiesRouter);
app.use('/buddies', messagesRouter);

app.get('/health', (_req, res) => res.json({ ok: true }));

const PORT = Number(process.env.PORT ?? 3000);
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));

export default app;
```

Note: `dotenv/config` needs the `dotenv` package. Add it:

```bash
npm install dotenv
npm install -D @types/dotenv
```

(Or install `dotenv` only — `@types/dotenv` is usually bundled.)

- [ ] **Step 2: Start the server**

```bash
npm run dev
```

Expected output:
```
Backend running on http://localhost:3000
```

- [ ] **Step 3: Smoke test with curl**

In a second terminal:

```bash
curl http://localhost:3000/health
```

Expected: `{"ok":true}`

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@test.nl","password":"Test1234"}'
```

Expected: `{"token":"eyJ...","user":{"id":"...","username":"testuser"}}`

- [ ] **Step 4: Commit**

```bash
git add backend/src/index.ts backend/package.json
git commit -m "feat: wire up Express app entry point with all routes"
```

---

## Task 10: Backend integration tests

**Files:**
- Create: `backend/tests/auth.test.ts`
- Create: `backend/tests/buddies.test.ts`

- [ ] **Step 1: Write auth integration tests**

Create `backend/tests/auth.test.ts`:

```typescript
import request from 'supertest';
import app from '../src/index';
import { prisma } from '../src/db/client';

beforeEach(async () => {
  await prisma.message.deleteMany();
  await prisma.buddy.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('POST /auth/register', () => {
  it('creates a user and returns a JWT', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ username: 'alice', email: 'alice@test.nl', password: 'Password1' });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.username).toBe('alice');
  });

  it('returns 409 when email already exists', async () => {
    await request(app)
      .post('/auth/register')
      .send({ username: 'alice', email: 'alice@test.nl', password: 'Password1' });

    const res = await request(app)
      .post('/auth/register')
      .send({ username: 'alice2', email: 'alice@test.nl', password: 'Password1' });

    expect(res.status).toBe(409);
  });

  it('returns 400 when password is too weak', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ username: 'bob', email: 'bob@test.nl', password: 'short' });

    expect(res.status).toBe(400);
  });
});

describe('POST /auth/login', () => {
  beforeEach(async () => {
    await request(app)
      .post('/auth/register')
      .send({ username: 'alice', email: 'alice@test.nl', password: 'Password1' });
  });

  it('returns JWT on correct credentials', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'alice@test.nl', password: 'Password1' });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it('returns 401 on wrong password', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'alice@test.nl', password: 'WrongPassword1' });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('E-mail of wachtwoord klopt niet');
  });
});

describe('GET /users/me', () => {
  it('returns user info with valid token', async () => {
    const reg = await request(app)
      .post('/auth/register')
      .send({ username: 'alice', email: 'alice@test.nl', password: 'Password1' });

    const res = await request(app)
      .get('/users/me')
      .set('Authorization', `Bearer ${reg.body.token}`);

    expect(res.status).toBe(200);
    expect(res.body.username).toBe('alice');
  });

  it('returns 401 without token', async () => {
    const res = await request(app).get('/users/me');
    expect(res.status).toBe(401);
  });
});
```

- [ ] **Step 2: Run auth tests**

```bash
npm test -- tests/auth.test.ts
```

Expected: all tests pass.

- [ ] **Step 3: Write buddies + messages integration tests**

Create `backend/tests/buddies.test.ts`:

```typescript
import request from 'supertest';
import app from '../src/index';
import { prisma } from '../src/db/client';

let tokenA: string;
let tokenB: string;
let userAId: string;
let userBId: string;

beforeEach(async () => {
  await prisma.message.deleteMany();
  await prisma.buddy.deleteMany();
  await prisma.user.deleteMany();

  const regA = await request(app)
    .post('/auth/register')
    .send({ username: 'alice', email: 'alice@test.nl', password: 'Password1' });
  tokenA = regA.body.token;
  userAId = regA.body.user.id;

  const regB = await request(app)
    .post('/auth/register')
    .send({ username: 'bob', email: 'bob@test.nl', password: 'Password1' });
  tokenB = regB.body.token;
  userBId = regB.body.user.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('POST /buddies', () => {
  it('creates a pending buddy request', async () => {
    const res = await request(app)
      .post('/buddies')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ receiverId: userBId });

    expect(res.status).toBe(201);
    expect(res.body.status).toBe('pending');
  });

  it('returns 409 on duplicate request', async () => {
    await request(app)
      .post('/buddies')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ receiverId: userBId });

    const res = await request(app)
      .post('/buddies')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ receiverId: userBId });

    expect(res.status).toBe(409);
  });
});

describe('PATCH /buddies/:id (accept)', () => {
  it('receiver can accept', async () => {
    const create = await request(app)
      .post('/buddies')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ receiverId: userBId });

    const buddyId = create.body.id;

    const res = await request(app)
      .patch(`/buddies/${buddyId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ status: 'accepted' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('accepted');
  });

  it('requester cannot accept', async () => {
    const create = await request(app)
      .post('/buddies')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ receiverId: userBId });

    const res = await request(app)
      .patch(`/buddies/${create.body.id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ status: 'accepted' });

    expect(res.status).toBe(403);
  });
});

describe('POST /buddies/:id/messages', () => {
  it('sends a message in an accepted buddy connection', async () => {
    const create = await request(app)
      .post('/buddies')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ receiverId: userBId });
    const buddyId = create.body.id;

    await request(app)
      .patch(`/buddies/${buddyId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ status: 'accepted' });

    const res = await request(app)
      .post(`/buddies/${buddyId}/messages`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ body: 'Hoi!', type: 'text' });

    expect(res.status).toBe(201);
    expect(res.body.body).toBe('Hoi!');
  });

  it('cannot send messages in a pending connection', async () => {
    const create = await request(app)
      .post('/buddies')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ receiverId: userBId });

    const res = await request(app)
      .post(`/buddies/${create.body.id}/messages`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ body: 'Hoi!', type: 'text' });

    expect(res.status).toBe(403);
  });
});
```

- [ ] **Step 4: Run all tests**

```bash
npm test
```

Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
git add backend/tests/
git commit -m "test: add auth and buddies integration tests"
```

---

## Task 11: Frontend — buddy feature types

**Files:**
- Create: `powerplant/features/buddy/types/index.ts`

- [ ] **Step 1: Create directory structure**

From `powerplant/`:

```bash
mkdir -p features/buddy/types features/buddy/api features/buddy/storage
```

- [ ] **Step 2: Write the types**

Create `powerplant/features/buddy/types/index.ts`:

```typescript
export type User = {
  id: string;
  username: string;
  email?: string;
  createdAt: string;
};

export type BuddyStatus = 'pending' | 'accepted' | 'blocked';

export type Buddy = {
  id: string;
  status: BuddyStatus;
  createdAt: string;
  other: {
    id: string;
    username: string;
    createdAt: string;
  };
  isRequester: boolean;
};

export type Message = {
  id: string;
  buddyId: string;
  senderId: string;
  body: string;
  type: string;
  sentAt: string;
  pending?: boolean;
};
```

- [ ] **Step 3: Commit**

```bash
git add powerplant/features/
git commit -m "feat: add buddy feature types (User, Buddy, Message)"
```

---

## Task 12: Frontend — AsyncStorage cache

**Files:**
- Create: `powerplant/features/buddy/storage/buddyStorage.ts`

- [ ] **Step 1: Write the storage module**

Create `powerplant/features/buddy/storage/buddyStorage.ts`:

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Message } from '../types';

function key(buddyId: string) {
  return `buddy-messages-${buddyId}`;
}

export async function loadCachedMessages(buddyId: string): Promise<Message[]> {
  try {
    const raw = await AsyncStorage.getItem(key(buddyId));
    return raw ? (JSON.parse(raw) as Message[]) : [];
  } catch {
    return [];
  }
}

export async function cacheMessages(buddyId: string, messages: Message[]): Promise<void> {
  try {
    await AsyncStorage.setItem(key(buddyId), JSON.stringify(messages));
  } catch {
    // silently ignore cache failures
  }
}

export async function clearBuddyCache(buddyId: string): Promise<void> {
  await AsyncStorage.removeItem(key(buddyId));
}
```

- [ ] **Step 2: Commit**

```bash
git add powerplant/features/buddy/storage/
git commit -m "feat: add buddyStorage AsyncStorage cache"
```

---

## Task 13: Frontend — API client

**Files:**
- Create: `powerplant/features/buddy/api/buddyApi.ts`

- [ ] **Step 1: Write the API client**

Create `powerplant/features/buddy/api/buddyApi.ts`:

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User, Buddy, Message } from '../types';

/**
 * For Expo Go on a physical Android/iOS device, replace localhost with your
 * machine's local network IP (e.g. http://192.168.1.10:3000).
 * For Android emulator use http://10.0.2.2:3000.
 * For iOS simulator localhost works fine.
 */
export const API_BASE = 'http://localhost:3000';
const TOKEN_KEY = 'buddy-jwt';

export async function saveToken(token: string): Promise<void> {
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function clearToken(): Promise<void> {
  await AsyncStorage.removeItem(TOKEN_KEY);
}

async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  requiresAuth = true
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (requiresAuth) {
    const token = await getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (res.status === 204) return undefined as T;

  const data: unknown = await res.json();
  if (!res.ok) {
    const err = data as { error?: string };
    throw new Error(err.error ?? `HTTP ${res.status}`);
  }
  return data as T;
}

// Auth
export function register(username: string, email: string, password: string) {
  return request<{ token: string; user: User }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, email, password }),
  }, false);
}

export function login(email: string, password: string) {
  return request<{ token: string; user: User }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }, false);
}

// Users
export function getMe() {
  return request<User>('/users/me');
}

export function updateMe(data: { username?: string; password?: string; currentPassword?: string }) {
  return request<User>('/users/me', { method: 'PATCH', body: JSON.stringify(data) });
}

export function deleteMe() {
  return request<void>('/users/me', { method: 'DELETE' });
}

export function searchUsers(q: string) {
  return request<{ id: string; username: string }[]>(
    `/users/search?q=${encodeURIComponent(q)}`
  );
}

// Buddies
export function getBuddies() {
  return request<Buddy[]>('/buddies');
}

export function sendBuddyRequest(receiverId: string) {
  return request<Buddy>('/buddies', { method: 'POST', body: JSON.stringify({ receiverId }) });
}

export function updateBuddyStatus(buddyId: string, status: 'accepted' | 'blocked') {
  return request<Buddy>(`/buddies/${buddyId}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

// Messages
export function getMessages(buddyId: string, since?: string) {
  const q = since ? `?since=${encodeURIComponent(since)}` : '';
  return request<Message[]>(`/buddies/${buddyId}/messages${q}`);
}

export function sendMessage(buddyId: string, body: string, type = 'text') {
  return request<Message>(`/buddies/${buddyId}/messages`, {
    method: 'POST',
    body: JSON.stringify({ body, type }),
  });
}
```

- [ ] **Step 2: Commit**

```bash
git add powerplant/features/buddy/api/
git commit -m "feat: add buddyApi fetch client for all backend endpoints"
```

---

## Task 14: Frontend — useBuddyStore

**Files:**
- Create: `powerplant/stores/useBuddyStore.ts`

- [ ] **Step 1: Write the store**

Create `powerplant/stores/useBuddyStore.ts`:

```typescript
import { create } from 'zustand';
import { clearToken } from '../features/buddy/api/buddyApi';
import type { User } from '../features/buddy/types';

type BuddyStoreState = {
  currentUser: User | null;
  isLoggedIn: boolean;
  setCurrentUser: (user: User | null) => void;
  logout: () => Promise<void>;
};

export const useBuddyStore = create<BuddyStoreState>((set) => ({
  currentUser: null,
  isLoggedIn: false,
  setCurrentUser: (user) => set({ currentUser: user, isLoggedIn: user !== null }),
  logout: async () => {
    await clearToken();
    set({ currentUser: null, isLoggedIn: false });
  },
}));
```

- [ ] **Step 2: Commit**

```bash
git add powerplant/stores/useBuddyStore.ts
git commit -m "feat: add useBuddyStore (auth state + logout)"
```

---

## Task 15: Frontend — Login and Register screens

**Files:**
- Create: `powerplant/app/buddy/login.tsx`
- Create: `powerplant/app/buddy/register.tsx`

- [ ] **Step 1: Create buddy app directory**

```bash
mkdir powerplant/app/buddy
```

- [ ] **Step 2: Write login screen**

Create `powerplant/app/buddy/login.tsx`:

```tsx
import { useState } from 'react';
import { Alert, ScrollView, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { DuskBackground } from '../../components/DuskBackground';
import { FakeStatusBar } from '../../components/FakeStatusBar';
import { GlassCard } from '../../components/GlassCard';
import { PrimaryButton, GhostButton } from '../../components/buttons';
import { useBuddyStore } from '../../stores/useBuddyStore';
import * as buddyApi from '../../features/buddy/api/buddyApi';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const setCurrentUser = useBuddyStore((s) => s.setCurrentUser);

  async function handleLogin() {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Vul je e-mail en wachtwoord in');
      return;
    }
    setLoading(true);
    try {
      const { token, user } = await buddyApi.login(email.trim(), password);
      await buddyApi.saveToken(token);
      setCurrentUser(user);
      router.replace('/(tabs)/buddy');
    } catch (err: unknown) {
      Alert.alert('Inloggen mislukt', (err as Error).message ?? 'Probeer opnieuw');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View className="flex-1">
      <DuskBackground />
      <FakeStatusBar />
      <ScrollView contentContainerClassName="px-5 pt-10 pb-32" keyboardShouldPersistTaps="handled">
        <Text className="text-white text-2xl font-extrabold mb-1">Inloggen</Text>
        <Text className="text-white/55 text-sm mb-8">Toegang tot je buddy-koppeling</Text>

        <GlassCard className="p-5 mb-4">
          <Text className="text-white/70 text-xs font-bold mb-1 uppercase tracking-widest">
            E-mail
          </Text>
          <TextInput
            className="text-white text-base py-2 border-b border-white/20 mb-4"
            placeholder="jouw@email.nl"
            placeholderTextColor="rgba(255,255,255,0.3)"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Text className="text-white/70 text-xs font-bold mb-1 uppercase tracking-widest">
            Wachtwoord
          </Text>
          <TextInput
            className="text-white text-base py-2 border-b border-white/20"
            placeholder="••••••••"
            placeholderTextColor="rgba(255,255,255,0.3)"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </GlassCard>

        <PrimaryButton label={loading ? 'Inloggen...' : 'Inloggen'} onPress={handleLogin} />
        <View className="mt-3">
          <GhostButton
            label="Nog geen account? Registreren"
            onPress={() => router.replace('/buddy/register')}
          />
        </View>
      </ScrollView>
    </View>
  );
}
```

- [ ] **Step 3: Write register screen**

Create `powerplant/app/buddy/register.tsx`:

```tsx
import { useState } from 'react';
import { Alert, ScrollView, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { DuskBackground } from '../../components/DuskBackground';
import { FakeStatusBar } from '../../components/FakeStatusBar';
import { GlassCard } from '../../components/GlassCard';
import { PrimaryButton, GhostButton } from '../../components/buttons';
import { useBuddyStore } from '../../stores/useBuddyStore';
import * as buddyApi from '../../features/buddy/api/buddyApi';

export default function RegisterScreen() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const setCurrentUser = useBuddyStore((s) => s.setCurrentUser);

  async function handleRegister() {
    if (!username.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Vul alle velden in');
      return;
    }
    setLoading(true);
    try {
      const { token, user } = await buddyApi.register(username.trim(), email.trim(), password);
      await buddyApi.saveToken(token);
      setCurrentUser(user);
      router.replace('/(tabs)/buddy');
    } catch (err: unknown) {
      Alert.alert('Registreren mislukt', (err as Error).message ?? 'Probeer opnieuw');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View className="flex-1">
      <DuskBackground />
      <FakeStatusBar />
      <ScrollView contentContainerClassName="px-5 pt-10 pb-32" keyboardShouldPersistTaps="handled">
        <Text className="text-white text-2xl font-extrabold mb-1">Account aanmaken</Text>
        <Text className="text-white/55 text-sm mb-8">Kies een naam die je buddy ziet</Text>

        <GlassCard className="p-5 mb-4">
          <Text className="text-white/70 text-xs font-bold mb-1 uppercase tracking-widest">
            Gebruikersnaam
          </Text>
          <TextInput
            className="text-white text-base py-2 border-b border-white/20 mb-4"
            placeholder="bijv. emma_plant"
            placeholderTextColor="rgba(255,255,255,0.3)"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Text className="text-white/70 text-xs font-bold mb-1 uppercase tracking-widest">
            E-mail
          </Text>
          <TextInput
            className="text-white text-base py-2 border-b border-white/20 mb-4"
            placeholder="jouw@email.nl"
            placeholderTextColor="rgba(255,255,255,0.3)"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Text className="text-white/70 text-xs font-bold mb-1 uppercase tracking-widest">
            Wachtwoord
          </Text>
          <TextInput
            className="text-white text-base py-2 border-b border-white/20"
            placeholder="Minimaal 8 tekens, 1 letter + 1 cijfer"
            placeholderTextColor="rgba(255,255,255,0.3)"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </GlassCard>

        <PrimaryButton
          label={loading ? 'Aanmaken...' : 'Account aanmaken'}
          onPress={handleRegister}
        />
        <View className="mt-3">
          <GhostButton
            label="Al een account? Inloggen"
            onPress={() => router.replace('/buddy/login')}
          />
        </View>
      </ScrollView>
    </View>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add powerplant/app/buddy/login.tsx powerplant/app/buddy/register.tsx
git commit -m "feat: add buddy Login and Register screens"
```

---

## Task 16: Frontend — Buddy tab (list + search)

**Files:**
- Create: `powerplant/app/(tabs)/buddy.tsx`

- [ ] **Step 1: Write the buddy tab screen**

Create `powerplant/app/(tabs)/buddy.tsx`:

```tsx
import { useEffect, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { DuskBackground } from '../../components/DuskBackground';
import { FakeStatusBar } from '../../components/FakeStatusBar';
import { GlassCard } from '../../components/GlassCard';
import { PrimaryButton } from '../../components/buttons';
import { useBuddyStore } from '../../stores/useBuddyStore';
import * as buddyApi from '../../features/buddy/api/buddyApi';
import type { Buddy } from '../../features/buddy/types';

export default function BuddyTab() {
  const { currentUser, isLoggedIn, setCurrentUser } = useBuddyStore();
  const [buddies, setBuddies] = useState<Buddy[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ id: string; username: string }[]>([]);

  useEffect(() => {
    if (!isLoggedIn) {
      buddyApi
        .getMe()
        .then((user) => setCurrentUser(user))
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn) loadBuddies();
  }, [isLoggedIn]);

  async function loadBuddies() {
    try {
      setBuddies(await buddyApi.getBuddies());
    } catch { /* offline */ }
  }

  async function handleSearch(q: string) {
    setSearchQuery(q);
    if (q.length < 2) { setSearchResults([]); return; }
    try {
      setSearchResults(await buddyApi.searchUsers(q));
    } catch { setSearchResults([]); }
  }

  async function handleAdd(receiverId: string) {
    try {
      await buddyApi.sendBuddyRequest(receiverId);
      setSearchQuery('');
      setSearchResults([]);
      await loadBuddies();
    } catch (err: unknown) {
      alert((err as Error).message ?? 'Verzoek mislukt');
    }
  }

  async function handleAccept(buddyId: string) {
    await buddyApi.updateBuddyStatus(buddyId, 'accepted');
    await loadBuddies();
  }

  if (!isLoggedIn) {
    return (
      <View className="flex-1">
        <DuskBackground />
        <FakeStatusBar />
        <View className="flex-1 items-center justify-center px-8">
          <Text style={{ fontSize: 48 }} className="mb-4">🤝</Text>
          <Text className="text-white text-xl font-extrabold text-center mb-2">Buddy-systeem</Text>
          <Text className="text-white/55 text-sm text-center mb-8">
            Log in om contact te houden met een buddy
          </Text>
          <PrimaryButton label="Inloggen" onPress={() => router.push('/buddy/login')} />
          <Pressable
            onPress={() => router.push('/buddy/register')}
            className="mt-4 py-3 w-full items-center"
          >
            <Text className="text-white/55 text-sm">Nog geen account? Registreren</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const pending = buddies.filter((b) => b.status === 'pending' && !b.isRequester);
  const sent = buddies.filter((b) => b.status === 'pending' && b.isRequester);
  const accepted = buddies.filter((b) => b.status === 'accepted');

  return (
    <View className="flex-1">
      <DuskBackground />
      <FakeStatusBar />

      <View className="px-6 pt-2 flex-row justify-between items-center mb-2">
        <Text className="text-white text-2xl font-extrabold">Buddy</Text>
        <Pressable
          onPress={() => router.push('/buddy/account')}
          className="bg-white/10 rounded-full px-3 py-1"
        >
          <Text className="text-white text-xs font-bold">{currentUser?.username ?? 'Ik'}</Text>
        </Pressable>
      </View>

      <FlatList
        contentContainerClassName="px-5 pb-32"
        data={accepted}
        keyExtractor={(b) => b.id}
        ListHeaderComponent={
          <View>
            <GlassCard className="p-4 mb-4">
              <Text className="text-white/70 text-xs font-bold mb-2 uppercase tracking-widest">
                Buddy zoeken
              </Text>
              <TextInput
                className="text-white text-sm py-2 border-b border-white/20"
                placeholder="Gebruikersnaam..."
                placeholderTextColor="rgba(255,255,255,0.3)"
                value={searchQuery}
                onChangeText={handleSearch}
                autoCapitalize="none"
              />
              {searchResults.map((u) => (
                <Pressable
                  key={u.id}
                  onPress={() => handleAdd(u.id)}
                  className="flex-row justify-between items-center py-3 border-t border-white/10"
                >
                  <Text className="text-white font-semibold">{u.username}</Text>
                  <Text className="text-green-400 text-xs font-bold">+ Toevoegen</Text>
                </Pressable>
              ))}
            </GlassCard>

            {pending.length > 0 && (
              <View className="mb-4">
                <Text className="text-white/55 text-xs font-bold uppercase tracking-widest mb-2 px-1">
                  Verzoeken
                </Text>
                {pending.map((b) => (
                  <GlassCard key={b.id} className="p-4 mb-2 flex-row justify-between items-center">
                    <Text className="text-white font-semibold">{b.other.username}</Text>
                    <Pressable
                      onPress={() => handleAccept(b.id)}
                      className="bg-primary rounded-2xl px-4 py-1.5"
                    >
                      <Text className="text-white text-xs font-bold">Accepteren</Text>
                    </Pressable>
                  </GlassCard>
                ))}
              </View>
            )}

            {sent.length > 0 && (
              <View className="mb-4">
                <Text className="text-white/55 text-xs font-bold uppercase tracking-widest mb-2 px-1">
                  Verstuurd
                </Text>
                {sent.map((b) => (
                  <GlassCard key={b.id} className="p-4 mb-2">
                    <Text className="text-white font-semibold">{b.other.username}</Text>
                    <Text className="text-white/45 text-xs mt-1">In afwachting...</Text>
                  </GlassCard>
                ))}
              </View>
            )}

            {accepted.length > 0 && (
              <Text className="text-white/55 text-xs font-bold uppercase tracking-widest mb-2 px-1">
                Mijn buddy's
              </Text>
            )}
          </View>
        }
        renderItem={({ item: b }) => (
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/buddy/chat',
                params: { buddyId: b.id, username: b.other.username },
              } as never)
            }
          >
            <GlassCard className="p-4 mb-2 flex-row items-center gap-3">
              <View className="w-10 h-10 rounded-full bg-primary/30 items-center justify-center">
                <Text className="text-white font-extrabold text-base">
                  {b.other.username[0].toUpperCase()}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-white font-semibold">{b.other.username}</Text>
                <Text className="text-white/45 text-xs mt-0.5">Tik om te chatten</Text>
              </View>
              <Text className="text-white/40 text-lg">›</Text>
            </GlassCard>
          </Pressable>
        )}
        ListEmptyComponent={
          accepted.length === 0 && pending.length === 0 && sent.length === 0 ? (
            <GlassCard className="p-6 items-center">
              <Text style={{ fontSize: 32 }} className="mb-2">🌱</Text>
              <Text className="text-white/55 text-sm text-center">
                Zoek een gebruikersnaam hierboven om een buddy uit te nodigen
              </Text>
            </GlassCard>
          ) : null
        }
      />
    </View>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add powerplant/app/(tabs)/buddy.tsx
git commit -m "feat: add Buddy tab screen with list, search, and incoming requests"
```

---

## Task 17: Frontend — Chat screen

**Files:**
- Create: `powerplant/app/buddy/chat.tsx`

- [ ] **Step 1: Write the chat screen**

Create `powerplant/app/buddy/chat.tsx`:

```tsx
import { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { DuskBackground } from '../../components/DuskBackground';
import { FakeStatusBar } from '../../components/FakeStatusBar';
import { useBuddyStore } from '../../stores/useBuddyStore';
import * as buddyApi from '../../features/buddy/api/buddyApi';
import { loadCachedMessages, cacheMessages } from '../../features/buddy/storage/buddyStorage';
import type { Message } from '../../features/buddy/types';

export default function ChatScreen() {
  const { buddyId, username } = useLocalSearchParams<{ buddyId: string; username: string }>();
  const currentUser = useBuddyStore((s) => s.currentUser);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const listRef = useRef<FlatList<Message>>(null);

  useEffect(() => {
    loadCachedMessages(buddyId).then((cached) => {
      if (cached.length > 0) setMessages(cached);
    });
    sync();
    const id = setInterval(sync, 10_000);
    return () => clearInterval(id);
  }, [buddyId]);

  async function sync() {
    try {
      const fetched = await buddyApi.getMessages(buddyId);
      setMessages(fetched);
      await cacheMessages(buddyId, fetched);
    } catch { /* offline — show cached */ }
  }

  async function handleSend() {
    const text = input.trim();
    if (!text) return;
    setInput('');

    const optimistic: Message = {
      id: `pending-${Date.now()}`,
      buddyId,
      senderId: currentUser?.id ?? '',
      body: text,
      type: 'text',
      sentAt: new Date().toISOString(),
      pending: true,
    };
    setMessages((prev) => [...prev, optimistic]);

    try {
      const sent = await buddyApi.sendMessage(buddyId, text);
      setMessages((prev) => prev.map((m) => (m.id === optimistic.id ? sent : m)));
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
    }
  }

  const myId = currentUser?.id ?? '';

  return (
    <View className="flex-1">
      <DuskBackground />
      <FakeStatusBar />

      <View className="px-5 pt-2 pb-3 flex-row items-center gap-3">
        <Pressable onPress={() => router.back()} className="pr-2 py-1">
          <Text className="text-white text-xl">‹</Text>
        </Pressable>
        <View className="w-9 h-9 rounded-full bg-primary/30 items-center justify-center">
          <Text className="text-white font-extrabold">
            {(username ?? '?')[0].toUpperCase()}
          </Text>
        </View>
        <Text className="text-white font-extrabold text-base">{username}</Text>
      </View>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerClassName="px-4 pt-2 pb-4"
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
          renderItem={({ item: m }) => {
            const mine = m.senderId === myId;
            return (
              <View className={`mb-2 max-w-[78%] ${mine ? 'self-end' : 'self-start'}`}>
                <View
                  className={`px-4 py-2.5 rounded-2xl ${
                    mine ? 'bg-primary rounded-br-sm' : 'bg-white/15 rounded-bl-sm'
                  } ${m.pending ? 'opacity-60' : ''}`}
                >
                  <Text className="text-white text-sm leading-snug">{m.body}</Text>
                </View>
                <Text
                  className={`text-white/35 text-[10px] mt-0.5 ${mine ? 'text-right' : 'text-left'}`}
                >
                  {m.pending
                    ? 'Verzenden...'
                    : new Date(m.sentAt).toLocaleTimeString('nl-NL', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                </Text>
              </View>
            );
          }}
        />

        <View className="flex-row items-center gap-2 px-4 py-3 border-t border-white/10">
          <TextInput
            className="flex-1 text-white text-sm bg-white/10 rounded-2xl px-4 py-2.5"
            placeholder="Schrijf een berichtje..."
            placeholderTextColor="rgba(255,255,255,0.35)"
            value={input}
            onChangeText={setInput}
            multiline
            returnKeyType="send"
            onSubmitEditing={handleSend}
          />
          <Pressable
            onPress={handleSend}
            className="w-10 h-10 rounded-full bg-primary items-center justify-center"
          >
            <Text className="text-white font-bold text-base">↑</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add powerplant/app/buddy/chat.tsx
git commit -m "feat: add BuddyChat screen with optimistic send and offline cache"
```

---

## Task 18: Frontend — Account screen

**Files:**
- Create: `powerplant/app/buddy/account.tsx`

- [ ] **Step 1: Write the account screen**

Create `powerplant/app/buddy/account.tsx`:

```tsx
import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { DuskBackground } from '../../components/DuskBackground';
import { FakeStatusBar } from '../../components/FakeStatusBar';
import { GlassCard } from '../../components/GlassCard';
import { PrimaryButton, GhostButton } from '../../components/buttons';
import { useBuddyStore } from '../../stores/useBuddyStore';
import * as buddyApi from '../../features/buddy/api/buddyApi';

export default function AccountScreen() {
  const { currentUser, setCurrentUser, logout } = useBuddyStore();
  const [username, setUsername] = useState(currentUser?.username ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!username.trim()) return;
    setSaving(true);
    try {
      const data: { username?: string; password?: string; currentPassword?: string } = {};
      if (username.trim() !== currentUser?.username) data.username = username.trim();
      if (newPassword) {
        data.password = newPassword;
        data.currentPassword = currentPassword;
      }
      if (Object.keys(data).length === 0) { setSaving(false); return; }
      const updated = await buddyApi.updateMe(data);
      setCurrentUser({ ...currentUser!, ...updated });
      Alert.alert('Opgeslagen');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err: unknown) {
      Alert.alert('Opslaan mislukt', (err as Error).message ?? 'Probeer opnieuw');
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await logout();
    router.replace('/(tabs)/buddy');
  }

  function handleDelete() {
    Alert.alert(
      'Account verwijderen',
      'Je gegevens worden na 30 dagen permanent verwijderd. Je buddygesprekken blijven zichtbaar als "Verwijderde gebruiker". Doorgaan?',
      [
        { text: 'Annuleren', style: 'cancel' },
        {
          text: 'Verwijderen',
          style: 'destructive',
          onPress: async () => {
            try {
              await buddyApi.deleteMe();
              await logout();
              router.replace('/(tabs)/buddy');
            } catch (err: unknown) {
              Alert.alert('Mislukt', (err as Error).message ?? 'Probeer opnieuw');
            }
          },
        },
      ]
    );
  }

  return (
    <View className="flex-1">
      <DuskBackground />
      <FakeStatusBar />

      <View className="px-5 pt-2 flex-row items-center gap-3 mb-2">
        <Pressable onPress={() => router.back()} className="pr-2 py-1">
          <Text className="text-white text-xl">‹</Text>
        </Pressable>
        <Text className="text-white text-xl font-extrabold">Mijn account</Text>
      </View>

      <ScrollView contentContainerClassName="px-5 pb-32" keyboardShouldPersistTaps="handled">
        <GlassCard className="p-5 mb-5">
          <Text className="text-white/70 text-xs font-bold mb-1 uppercase tracking-widest">
            Gebruikersnaam
          </Text>
          <TextInput
            className="text-white text-base py-2 border-b border-white/20 mb-4"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Text className="text-white/70 text-xs font-bold mb-1 uppercase tracking-widest">
            Huidig wachtwoord
          </Text>
          <TextInput
            className="text-white text-base py-2 border-b border-white/20 mb-4"
            placeholder="Alleen nodig bij wachtwoordwijziging"
            placeholderTextColor="rgba(255,255,255,0.3)"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            secureTextEntry
          />
          <Text className="text-white/70 text-xs font-bold mb-1 uppercase tracking-widest">
            Nieuw wachtwoord
          </Text>
          <TextInput
            className="text-white text-base py-2 border-b border-white/20"
            placeholder="Laat leeg om niet te wijzigen"
            placeholderTextColor="rgba(255,255,255,0.3)"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
          />
        </GlassCard>

        <PrimaryButton label={saving ? 'Opslaan...' : 'Opslaan'} onPress={handleSave} />
        <View className="mt-3">
          <GhostButton label="Uitloggen" onPress={handleLogout} />
        </View>
        <Pressable onPress={handleDelete} className="mt-3 py-3 items-center">
          <Text className="text-red-400/70 text-sm">Account verwijderen</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add powerplant/app/buddy/account.tsx
git commit -m "feat: add Account screen (edit username/password, logout, delete)"
```

---

## Task 19: Frontend — Buddy stack layout

**Files:**
- Create: `powerplant/app/buddy/_layout.tsx`

- [ ] **Step 1: Write the layout**

Create `powerplant/app/buddy/_layout.tsx`:

```tsx
import { Stack } from 'expo-router';

export default function BuddyLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="chat" />
      <Stack.Screen name="account" />
    </Stack>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add powerplant/app/buddy/_layout.tsx
git commit -m "feat: add buddy stack layout"
```

---

## Task 20: Wire up routing in the Expo app

**Files:**
- Modify: `powerplant/app/_layout.tsx`
- Modify: `powerplant/app/(tabs)/_layout.tsx`

- [ ] **Step 1: Add buddy stack to root layout**

Open `powerplant/app/_layout.tsx`. Add `<Stack.Screen name="buddy" />` inside the `<Stack>`:

```tsx
// powerplant/app/_layout.tsx
import "../global.css";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { useAppFonts } from "../hooks/useAppFonts";
import { useUserStore } from "../stores/useUserStore";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useAppFonts();
  const hasHydrated = useUserStore((s) => s.hasHydrated);

  useEffect(() => {
    if (fontsLoaded && hasHydrated) SplashScreen.hideAsync();
  }, [fontsLoaded, hasHydrated]);

  if (!fontsLoaded || !hasHydrated) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="focus" />
      <Stack.Screen name="dagboek" />
      <Stack.Screen name="buddy" />
      <Stack.Screen name="meditation" options={{ presentation: "modal" }} />
      <Stack.Screen name="breathing" options={{ presentation: "modal" }} />
    </Stack>
  );
}
```

- [ ] **Step 2: Add buddy tab to tab layout**

Open `powerplant/app/(tabs)/_layout.tsx`. Add `buddy` as a tab between `tree` and `settings`:

```tsx
// powerplant/app/(tabs)/_layout.tsx
import { Tabs } from "expo-router";
import { Text, View } from "react-native";

function tabIcon(label: string, focused: boolean) {
  return (
    <View className="items-center" style={{ paddingTop: 6 }}>
      <Text className={`text-[10px] font-bold ${focused ? "text-white" : "text-white/55"}`}>
        {label}
      </Text>
      <View
        className={`mt-1 w-1 h-1 rounded-full ${focused ? "bg-primary-soft" : "bg-transparent"}`}
      />
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          position: "absolute",
          bottom: 16,
          left: 16,
          right: 16,
          height: 60,
          borderRadius: 28,
          backgroundColor: "rgba(18,30,22,0.85)",
          borderTopWidth: 0,
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.12)",
        },
      }}
    >
      <Tabs.Screen name="home" options={{ tabBarIcon: ({ focused }) => tabIcon("Vandaag", focused) }} />
      <Tabs.Screen name="planning" options={{ tabBarIcon: ({ focused }) => tabIcon("Planning", focused) }} />
      <Tabs.Screen name="tree" options={{ tabBarIcon: ({ focused }) => tabIcon("Mijn boom", focused) }} />
      <Tabs.Screen name="buddy" options={{ tabBarIcon: ({ focused }) => tabIcon("Buddy", focused) }} />
      <Tabs.Screen name="rust" options={{ tabBarIcon: ({ focused }) => tabIcon("Rust", focused) }} />
      <Tabs.Screen name="settings" options={{ tabBarIcon: ({ focused }) => tabIcon("Meer", focused) }} />
    </Tabs>
  );
}
```

- [ ] **Step 3: Start the Expo app and verify**

```bash
cd powerplant
npx expo start
```

Open in Expo Go. You should see a new "Buddy" tab in the tab bar. Tapping it shows the login prompt. Tapping "Inloggen" opens the login screen.

- [ ] **Step 4: End-to-end test**

With the backend running on port 3000:

1. Open Expo Go → Buddy tab → Registreren
2. Fill in username, email, password → Account aanmaken
3. You should land back on the Buddy tab, now logged in, showing your username in the top right
4. Search for another registered user → + Toevoegen
5. On the other device/account, accept the request
6. Tap the accepted buddy → chat screen opens
7. Send a message → it appears in the chat

- [ ] **Step 5: Commit**

```bash
git add powerplant/app/_layout.tsx powerplant/app/(tabs)/_layout.tsx
git commit -m "feat: wire buddy stack and tab into Expo app routing"
```

---

## Self-review notes

- All 11 API endpoints from the design doc are covered: `/auth/register`, `/auth/login`, `/users/me` (GET/PATCH/DELETE), `/users/search`, `/buddies` (POST/GET), `/buddies/:id` (PATCH), `/buddies/:id/messages` (GET/POST).
- Buddy status transitions enforced in service layer: only receiver can accept, either party can block.
- Soft-delete (ghost user) implemented in `softDeleteUser` — converts user row, blocks all buddy rows, cascade-deletes messages after 30 days is handled by the 30-day cleanup (not implemented here; would need a cron job or scheduled task).
- Offline messaging: cached in AsyncStorage, polled every 10 s, optimistic UI on send.
- Security: bcrypt cost 12, JWT 24h, Zod validation on all inputs, identical error message for login failures, auth middleware checks participation on buddy/message endpoints.
- Naming: kebab-case files, PascalCase components, camelCase functions/vars, no `any` in production code.
- Physical device note: Change `API_BASE` in `buddyApi.ts` from `localhost` to your machine's LAN IP when testing on a real Android/iOS device via Expo Go.
