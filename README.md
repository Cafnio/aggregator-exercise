# Campaign Aggregator API

Project to solve the Take-Home Task: Marketing Campaign Aggregator

This is a TypeScript Node.js and Express service designed to fetch, aggregate, and normalize marketing campaign data from third-party advertising APIs (such as Google Ads and Meta Ads).

It normalizes response schemas from disparate sources, supports pagination, implements automatic retry behavior for rate limits and network glitches, and serves unified data and performance summaries.

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v20+ recommended)
- [npm](https://www.npmjs.com/)

### Installation

Clone the repository and install the dependencies:

```bash
npm install
```

### Environment Configuration

Create a `.env` file in the root directory:

```env
PORT=3000
NODE_ENV=development
```

---

## Commands

| Command | Description |
|---|---|
| `npm run dev` | Starts the TypeScript development server with hot reloading (`tsx watch`). |
| `npm run build` | Compiles the TypeScript source files to JavaScript in the `dist` directory. |
| `npm start` | Runs the compiled JavaScript application from the `dist` directory. |
| `npm test` | Runs integration tests using the native Node.js test runner. |

---

## API Reference

### 1. Health Check
Checks if the server is running and returns basic uptime information.

- **URL:** `/api/health`
- **Method:** `GET`
- **Response Example (`200 OK`):**
  ```json
  {
    "status": "up",
    "timestamp": "2026-07-04T16:00:00.000Z",
    "uptime": 12.34
  }
  ```

### 2. Get Aggregated Campaigns
Fetches and aggregates campaign data from Google and/or Meta based on the URLs and access tokens provided.

- **URL:** `/api/campaigns`
- **Method:** `GET`
- **Query Parameters:**
  - `googleUrl` *(Optional)*: The target API URL for the Google campaigns endpoint.
  - `googleToken` *(Optional)*: The bearer token for the Google Ads API.
  - `metaUrl` *(Optional)*: The target API URL for the Meta campaigns endpoint.
  - `metaToken` *(Optional)*: The bearer token for the Meta Ads API.
  
  > **Note:** At least one provider URL must be provided.

- **Response Example (`200 OK`):**
  ```json
  {
    "data": [
      {
        "source": "google",
        "campaignId": "g_101",
        "campaignName": "Summer Sale Google",
        "date": "2026-07-01",
        "spendEur": 150.5,
        "clicks": 300,
        "impressions": 10000,
        "conversions": 15
      },
      {
        "source": "meta",
        "campaignId": "m_202",
        "campaignName": "Summer Sale Meta",
        "date": "2026-07-01",
        "spendEur": 200.0,
        "clicks": 0,
        "impressions": 8000,
        "conversions": null
      }
    ],
    "partialFailure": false,
    "failedProviders": []
  }
  ```

### 3. Get Campaign Summary
Aggregates campaigns and calculates performance metrics (totals and breakdown per active provider).

- **URL:** `/api/campaigns/summary`
- **Method:** `GET`
- **Query Parameters:** Same query parameters as `/api/campaigns`.
- **Response Example (`200 OK`):**
  ```json
  {
    "totals": {
      "totalSpendEur": 350.5,
      "totalClicks": 300,
      "totalImpressions": 18000,
      "cpc": 1.1683,
      "ctr": 0.0167
    },
    "breakdown": {
      "google": {
        "totalSpendEur": 150.5,
        "totalClicks": 300,
        "totalImpressions": 10000,
        "cpc": 0.5017,
        "ctr": 0.03
      },
      "meta": {
        "totalSpendEur": 200,
        "totalClicks": 0,
        "totalImpressions": 8000,
        "cpc": 0,
        "ctr": 0
      }
    },
    "partialFailure": false,
    "failedProviders": []
  }
  ```

---

## Architecture & Project Structure

The codebase is structured logically under `src/`:

```
src/
├── index.ts                # Application setup (Express, Cors, Middlewares, Routing) and entry point (Starts server)
├── controllers/            # Receives requests, parses parameters, returns responses
│   └── campaignsController.ts
├── services/               # Core business logic and external API integrations
│   ├── aggregatorService.ts# Combines provider outputs and computes summaries
│   ├── baseProvider.ts     # Abstract provider class containing core pagination/retry logic
│   ├── googleProvider.ts   # Google-specific data fetching and schema normalization
│   ├── metaProvider.ts     # Meta-specific data fetching and schema normalization
│   └── interfaces/
│       └── ICampaignProvider.ts
├── helpers/                # Domain helpers
│   └── campaignSummaryBuilder.ts # Helper to compile performance breakdowns
├── models/                 # TypeScript interfaces and constants
│   ├── campaign.ts         # Standard unified structures
│   ├── campaignSummary.ts  # Response structures
│   ├── providerConfig.ts
│   └── providerTypes.ts
├── middlewares/            # Error handling and 404 middleware
├── utils/                  # Shared utilities (retry fetcher, config parser)
└── tests/                  # Integration tests
```

### Rate Limiting & Retry Logic
All requests to external provider APIs are wrapped with the `fetchWithRetry` utility which handles:
1. **HTTP 429:** Parses the `Retry-After` header to pause execution, then retries.
2. **Network Failures:** Retries with exponential backoff up to 3 times (default configuration).

---

## Key Decisions

1. **Provider Abstraction Pattern**:
   Developed the abstract [BaseProvider](file:///c:/Users/nfac9/Desktop/Projeto%20Empresa%20Alem%C3%A3/aggregator-api/src/services/baseProvider.ts) class and [ICampaignProvider](file:///c:/Users/nfac9/Desktop/Projeto%20Empresa%20Alem%C3%A3/aggregator-api/src/services/interfaces/ICampaignProvider.ts) interface. This decouples individual provider implementation details (like pagination, schema mapping, and query parameters) from the core [AggregatorService](file:///c:/Users/nfac9/Desktop/Projeto%20Empresa%20Alem%C3%A3/aggregator-api/src/services/aggregatorService.ts), ensuring new platforms can be added;
2. **Partial-Failure Isolation (`Promise.allSettled`)**:
   Used `Promise.allSettled` to fetch campaign data concurrently. If one third-party API is down or invalid credentials are provided, the system does not crash or fail the entire request. Instead, it completes with a `200 OK` and returns whatever data is successfully retrieved, alongside the `partialFailure: true` state and a list of `failedProviders` for debuggability;
3. **Robust Rate-Limit & Backoff Resilience**:
   Built dynamic rate-limit handling into the fetching layer (`fetchWithRetry`). If the provider sends an HTTP `429`, the helper parses the `Retry-After` header to calculate the precise pause duration, falling back to a custom exponential backoff when the header is missing.

---

## Assumptions

1. **Monetary/Currency Consistency**:
   Assumed all campaign spend values must be normalized to EUR. For example, Google Ads API provides expenditures in micro-units (`costMicros`), which are divided by `1,000,000` to yield regular EUR units.
2. **Request-Driven Configuration**:
   For now, I've Assumed target endpoint URLs and tokens should be supplied dynamically per request via query parameters. This should be later inserted into a database or other secure storage.
3. **Data Availability (CPC/CTR)**:
   Assumed that when clicks or impressions are zero (or absent), the calculation of CPC and CTR should result in `0` (skipping the division by zero, as stated in a requirement)

---

## Future Improvements

1. **Bearer Authentication & Payload Security**:
   Currently, third-party authentication tokens are passed as query parameters (`googleToken`, `metaToken`). In production, these sensitive tokens should ideally be retrieved from a secure secret manager or passed via standard HTTP headers.
2. **Result Caching**:
   Add a cache layer with a short TTL (Time To Live) to store responses. This prevents redundant external API calls for duplicate requests, avoiding rate limits and reducing overall response latency.
3. **Parallel Pagination Limiters / Streamed Responses**:
   Add configurable pagination limits to avoid long-running requests if a client has millions of campaigns. 

