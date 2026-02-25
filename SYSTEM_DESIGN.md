### FloatyGuide System Design

This diagram illustrates the high-level system architecture of the FloatyGuide platform, detailing the interactions between the end-user, client websites, and our core infrastructure.

```mermaid
graph TD
    subgraph "End User's Browser"
        U[End User]
        CW[Client Website]
        SDK[FloatyGuide SDK]
    end

    subgraph "FloatyGuide Platform (Cloud)"
        subgraph "Vercel"
            WEB[Next.js Web App]
        end

        subgraph "CDN"
            CDN_SDK[SDK Assets (widget.js, Lottie files)]
        end

        subgraph "Railway / AWS"
            API[NestJS Backend API]
            subgraph "Data Layer"
                REDIS[Redis]
                MONGO[MongoDB]
            end
        end
    end

    %% User Flows
    U -- Interacts with --> CW
    CW -- Loads --> SDK

    %% SDK Initialization Flow
    SDK -- "1. GET /v1/sdk/:projectId" --> API
    API -- "2. Cache/DB Lookup" --> REDIS
    REDIS -- "3. Cache Miss" --> API
    API -- "4. DB Query" --> MONGO
    MONGO -- "5. Returns Guide Config" --> API
    API -- "6. Caches Config & Returns to SDK" --> SDK
    SDK -- "7. Loads Animation from CDN" --> CDN_SDK
    SDK -- "8. Renders Guide" --> U

    %% Analytics Flow
    SDK -- "9. POST /v1/analytics/ingest (Batched Events)" --> API
    API -- "10. Pushes to Events Queue" --> REDIS
    REDIS -- "11. Background Worker polls queue" --> API
    API -- "12. Batch Inserts to DB" --> MONGO

    %% Website Owner (Admin) Flow
    subgraph "Website Owner's Browser"
        OWNER[Website Owner]
    end
    OWNER -- "Manages Guides" --> WEB
    WEB -- "API Calls (CRUD, Auth)" --> API

    %% Style Definitions
    classDef cloud_platform fill:#f9f9f9,stroke:#333,stroke-width:2px;
    classDef vercel_env fill:#f0f8ff,stroke:#0070f3,stroke-width:1px;
    classDef aws_env fill:#fff8f0,stroke:#ff9900,stroke-width:1px;
    classDef data_layer fill:#f0fff0,stroke:#3c9,stroke-width:1px;
    classDef user_browser fill:#fafad2,stroke:#b8860b,stroke-width:1px;


    class WEB,CDN_SDK,API,REDIS,MONGO cloud_platform;
    class WEB vercel_env;
    class API,REDIS,MONGO aws_env;
    class REDIS,MONGO data_layer;
    class U,CW,SDK,OWNER user_browser;

```

#### Diagram Legend & Flow Explanation:

1.  **Actors & Environments:**
    -   **End User's Browser**: Represents the environment where the end-user interacts with a client's website.
    -   **Website Owner's Browser**: The environment for your customer, where they configure their guides.
    -   **FloatyGuide Platform**: The core infrastructure, hosted on various cloud services. Vercel for the frontend, a provider like Railway or AWS for the backend, and a CDN for static asset delivery.

2.  **Admin Flow (Website Owner):**
    -   The `Website Owner` logs into the `Next.js Web App` (Dashboard).
    -   They create and configure guides, which triggers authenticated API calls to the `NestJS Backend API`.
    -   The API performs CRUD (Create, Read, Update, Delete) operations on the `MongoDB` database to persist these configurations.

3.  **SDK Initialization & Guide Delivery Flow:**
    -   An `End User` visits a `Client Website`.
    -   The website's HTML contains a `<script>` tag that loads `widget.js` from the `CDN`.
    -   The `FloatyGuide SDK` initializes and makes a `GET` request to the backend `API` with its unique `projectId`.
    -   The `API` first checks `Redis` for a cached version of the guide configuration.
    -   If it's a cache miss, the `API` queries `MongoDB`, retrieves the configuration, stores it in `Redis` for future requests, and returns the configuration JSON to the `SDK`.
    -   The `SDK` receives the configuration and dynamically loads necessary assets (like Lottie animation files) from the `CDN`.
    -   The guide is rendered in the user's browser.

4.  **Analytics Ingestion Flow:**
    -   As the `End User` interacts with the guide, the `SDK` collects tracking events.
    -   To minimize network requests, it batches these events and sends them periodically to the `/v1/analytics/ingest` endpoint on the `API`.
    -   The `API` endpoint is designed for speed; it does not process the events immediately. It pushes the raw batch of events into a `Redis` list (which acts as a job queue).
    -   A separate background worker process within the `API` infrastructure polls this Redis queue, pulls batches of events, formats them, and performs an efficient bulk insert into the `MongoDB` analytics collection. This makes the ingestion endpoint extremely fast and resilient to database slowdowns.
