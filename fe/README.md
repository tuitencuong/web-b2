# Frontend for Lab 2

This React app consumes the backend APIs:
- `/user/list`
- `/user/:id`
- `/photosOfUser/:id`

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start frontend:

```bash
npm start
```

Frontend runs on port 3000.

## Backend Connection

The app uses `fetchModel` in `src/lib/fetchModelData.js` and supports 3 ways to reach backend:

1. `REACT_APP_API_BASE_URL` (recommended for deployed/CodeSandbox setups)
2. CodeSandbox auto-mapping (`3000 -> 3001` hostname conversion)
3. Relative path (works with CRA proxy)

### Optional env config

Create `.env.development.local` if needed:

```bash
REACT_APP_API_BASE_URL=http://localhost:3001
```

If using local dev with proxy, backend should run on port `3001`.
