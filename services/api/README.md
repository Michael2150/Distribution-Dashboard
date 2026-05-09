# services/api

Express API that connects to PostgreSQL and Redis.

## Setup

Copy the example env file and fill in your values:

```bash
cp .env.example .env
```

Install dependencies:

```bash
npm install
```

## Running

Development (no build step):

```bash
npm run dev
```

Production:

```bash
npm run build
npm start
```

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Returns service status |
| GET | `/data/:id` | Fetch item by ID |
| POST | `/data` | Create item |
| PATCH | `/data/:id` | Update item |
| DELETE | `/data/:id` | Delete item |
