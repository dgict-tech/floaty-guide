# FloatyGuide SaaS Platform

This repository contains the full source code for the FloatyGuide platform, an embeddable animated cartoon assistant for websites.

## Architecture Overview

The platform is architected as a monorepo using `pnpm` workspaces. It consists of a set of decoupled services and packages that work together to deliver the FloatyGuide experience.

-   **`apps/web`**: A Next.js 14 application that serves both the public marketing website and the authenticated user dashboard.
-   **`apps/api`**: A NestJS backend API that handles user authentication, project management, guide configuration, and analytics ingestion.
-   **`packages/sdk`**: The core embeddable widget. This is a lightweight, vanilla TypeScript library designed for performance and isolation, bundled with `esbuild`.
-   **`packages/ui`**: A shared library of React components used by the `web` application.
-   **`packages/config`**: Shared configurations for tools like ESLint and TypeScript, ensuring consistency across the monorepo.
-   **`packages/tsconfig`**: Base TypeScript configurations (`tsconfig.json`) used by other projects in the monorepo.

### Data Flow

1.  **Configuration**: Users configure their guides in the `web` dashboard. The configuration is saved to MongoDB via the `api`.
2.  **SDK Initialization**: The `sdk` (`widget.js`) is embedded on a client's website. It calls a public endpoint on our `api` to fetch the specific guide configuration. This response is heavily cached in Redis.
3.  **Analytics Ingestion**: The `sdk` tracks user interactions and sends batched events to a high-throughput `/ingest` endpoint on the `api`. These events are buffered in a Redis queue before being written to MongoDB by a background worker.

## Getting Started

### Prerequisites

-   Node.js (v20.x or later)
-   pnpm (v8.x or later)
-   Docker (for running local MongoDB and Redis)

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/your-repo/floaty-guide.git
    cd floaty-guide
    ```

2.  Install dependencies using `pnpm`:
    ```bash
    pnpm install
    ```

3.  Set up local environment variables. Create a `.env` file in `apps/api` (see `apps/api/.env.example` for required variables).

### Running in Development

-   **Run Backend API**:
    ```bash
    pnpm dev:api
    ```

-   **Run Frontend Web App**:
    ```bash
    pnpm dev:web
    ```

-   **Build the SDK**:
    ```bash
    pnpm build:sdk
    ```
