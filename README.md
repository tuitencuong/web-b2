# Lab 2 - App Server and Database

Backend API for the photo sharing app using Express + MongoDB Atlas.

## Prerequisites

- Node.js 18+
- MongoDB Atlas connection string

## Setup (CodeSandbox friendly)

1. Create an environment variable named `DB_URL`.
2. Set its value to your MongoDB Atlas URI, for example:

```bash
mongodb+srv://<username>:<password>@<cluster-url>/<db-name>?retryWrites=true&w=majority
```

3. Install dependencies:

```bash
npm install
```

4. Load initial data into Atlas (this command wipes and reloads data):

```bash
npm run load-db
```

5. Start backend server:

```bash
npm start
```

Server uses `process.env.PORT` when available (CodeSandbox) and falls back to `3001` locally.

## Run Both BE + FE With One Command

Upload the whole folder to CodeSandbox, then run from root:

```bash
npm install
npm run load-db
npm run dev
```

Notes:
- `postinstall` automatically installs frontend dependencies in `fe/`.
- `npm run dev` starts backend on port `3001` and frontend on port `3000`.

## Required APIs

### `GET /user/list`
Returns an array of users for navigation sidebar with fields:
- `_id`
- `first_name`
- `last_name`

### `GET /user/:id`
Returns user details:
- `_id`
- `first_name`
- `last_name`
- `location`
- `description`
- `occupation`

If `id` is invalid or user does not exist, returns `400` with informative message.

### `GET /photosOfUser/:id`
Returns all photos of a user. Each photo contains:
- `_id`
- `user_id`
- `file_name`
- `date_time`
- `comments`

Each comment contains:
- `_id`
- `comment`
- `date_time`
- `user` with minimal info (`_id`, `first_name`, `last_name`)

If `id` is invalid or user does not exist, returns `400` with informative message.
