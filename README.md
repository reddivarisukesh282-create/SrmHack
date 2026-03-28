# MedAnnotate AI — Deployment & Setup Guide

## Prerequisites

- Node.js v18+
- MongoDB (local or Atlas)
- MetaMask browser extension
- Git

---

## Quick Start (Local Development)

### 1. Smart Contracts

```bash
cd contracts
npm install
npx hardhat compile
npx hardhat test

# Start local blockchain
npx hardhat node

# Deploy to local blockchain (in another terminal)
npx hardhat run scripts/deploy.js --network localhost
```

Copy the deployed contract address and update `frontend/.env`:
```
VITE_CONTRACT_ADDRESS=0x...your_deployed_address
```

### 2. Backend

```bash
cd backend
npm install

# Make sure MongoDB is running locally or update .env with Atlas URI
# Edit .env with your MongoDB connection string

npm run dev
```

Backend runs on `http://localhost:5000`

### 3. Seed Sample Data

```bash
cd backend
npm run seed
```

This creates sample tasks with medical images for demo.

### 4. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`

---

## Demo Walkthrough

### Step 1: Wallet Login
1. Open `http://localhost:5173`
2. Click **Connect MetaMask**
3. Approve the connection in MetaMask

### Step 2: Become Admin (for demo)
1. Navigate to **Admin Panel**
2. Click **Switch to Admin Role**
3. Create a new annotation task with an uploaded image

### Step 3: Doctor Annotation
1. Navigate to **Doctor Dashboard**
2. Click **Annotate** on an open task
3. Select a label (tumor, fracture, etc.)
4. Draw bounding boxes on the medical image
5. Click **Submit**

### Step 4: Admin Review
1. Go to **Admin Panel**
2. Click **Review** on a task with submissions
3. View the annotation overlay
4. Click **Approve** → triggers payment (if contract deployed)

---

## Testnet Deployment (Polygon Amoy)

### Deploy Contract

```bash
cd contracts

# Set environment variables
export PRIVATE_KEY=your_wallet_private_key
export POLYGON_AMOY_RPC=https://rpc-amoy.polygon.technology

npx hardhat run scripts/deploy.js --network amoy
```

### Get Testnet MATIC
- Visit https://faucet.polygon.technology/ (Amoy)
- Paste your wallet address

### Frontend Production

```bash
cd frontend
npm run build
# Deploy dist/ to Vercel, Netlify, etc.
```

### Backend Production

```bash
cd backend
# Set MONGODB_URI to your Atlas cluster
# Deploy to Render, Railway, or any Node.js host
npm start
```

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/users/login` | — | Wallet login/register |
| GET | `/api/users/:address` | — | Get user profile |
| PATCH | `/api/users/:address/role` | — | Update role (demo) |
| GET | `/api/tasks` | — | List all tasks |
| POST | `/api/tasks` | Admin | Create task |
| GET | `/api/tasks/:id` | — | Get task detail |
| PATCH | `/api/tasks/:id` | Auth | Update task |
| POST | `/api/annotations` | Auth | Submit annotation |
| GET | `/api/annotations/task/:taskId` | — | Task annotations |
| GET | `/api/annotations/doctor/:address` | — | Doctor submissions |
| PATCH | `/api/annotations/:id/approve` | Admin | Approve + pay |
| PATCH | `/api/annotations/:id/reject` | Admin | Reject |
| POST | `/api/upload` | — | Upload image |

---

## Smart Contract (Polygon)

### Functions
- `createTask(imageHash, description)` — Create task with MATIC reward (payable)
- `submitAnnotation(taskId, annotationHash)` — Doctor submits work
- `approveAnnotation(taskId, annotationIndex)` — Approve + auto-pay
- `rejectAnnotation(taskId, annotationIndex)` — Reject + reopen
- `getDoctorReputation(address)` — View reputation

---

## Project Structure

```
SRMHACK/
├── contracts/               # Solidity smart contracts
│   ├── contracts/MedAnnotate.sol
│   ├── scripts/deploy.js
│   ├── test/MedAnnotate.test.js
│   └── hardhat.config.js
├── backend/                 # Express API
│   ├── models/              # MongoDB schemas
│   ├── routes/              # API routes
│   ├── middleware/           # Auth
│   ├── uploads/             # Medical images
│   ├── seed.js              # Sample data
│   └── server.js
├── frontend/                # React + Vite
│   └── src/
│       ├── components/      # Navbar, Layout
│       ├── context/         # WalletContext
│       ├── contracts/       # ABI
│       ├── pages/           # All pages
│       └── utils/           # API client
├── prd.md
└── TECHSTACK .md
```
