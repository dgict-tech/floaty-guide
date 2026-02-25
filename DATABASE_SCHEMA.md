### FloatyGuide Database Schema

This document outlines the database schema for the FloatyGuide platform using MongoDB. The design prioritizes performance, scalability, and flexibility. We will use Mongoose as the Object Data Modeling (ODM) library in our NestJS backend to interact with this schema.

All `_id` fields are auto-generated MongoDB ObjectIDs. `createdAt` and `updatedAt` timestamps are managed automatically by Mongoose.

---

#### 1. `users` Collection

Stores information about registered users, including their credentials, roles, and associated projects.

```typescript
{
  "_id": ObjectId,
  "email": {
    "type": String,
    "required": true,
    "unique": true,
    "lowercase": true,
    "trim": true
  },
  "password": { // Stored as a hash (e.g., bcrypt)
    "type": String,
    "required": true
  },
  "name": {
    "type": String,
    "required": false
  },
  "role": {
    "type": String,
    "enum": ["owner", "admin", "member"],
    "default": "owner"
  },
  "projects": [{ // List of project IDs this user has access to
    "type": ObjectId,
    "ref": "Project"
  }],
  "refreshToken": { // For session management
    "type": String,
    "required": false
  },
  "createdAt": Date,
  "updatedAt": Date
}
```

-   **Indexes**:
    -   `{ "email": 1 }` (unique) - For fast login and registration checks.
    -   `{ "refreshToken": 1 }` - For efficient refresh token lookups.

---

#### 2. `projects` Collection

A project represents a single website or application where a FloatyGuide is installed. It acts as a container for guides and analytics.

```typescript
{
  "_id": ObjectId, // This is the `projectId` used in the SDK
  "name": {
    "type": String,
    "required": true,
    "trim": true
  },
  "owner": { // The user who created the project
    "type": ObjectId,
    "ref": "User",
    "required": true
  },
  "domains": [{ // Allowed domains for the embed script
    "type": String,
    "required": true,
    "trim": true
  }],
  "activeGuide": { // The currently published guide for this project
    "type": ObjectId,
    "ref": "Guide",
    "required": false // Can be null if no guide is active
  },
  "createdAt": Date,
  "updatedAt": Date
}
```

-   **Indexes**:
    -   `{ "owner": 1 }` - To quickly find all projects for a given user.
    -   `{ "domains": 1 }` - To validate script origins (security).

---

#### 3. `guides` Collection

This is the core collection, defining the behavior and content of an animated guide. We embed the steps directly for performance, as a guide and its steps are almost always queried together.

```typescript
{
  "_id": ObjectId,
  "name": {
    "type": String,
    "required": true
  },
  "project": { // The project this guide belongs to
    "type": ObjectId,
    "ref": "Project",
    "required": true
  },
  "character": {
    "type": String,
    "enum": ["lottie-character-1", "lottie-character-2"], // Example character keys
    "default": "lottie-character-1"
  },
  "voiceEnabled": {
    "type": Boolean,
    "default": false
  },
  "ai": { // Configuration for the optional AI mode
    "enabled": { "type": Boolean, "default": false },
    "mode": { "type": String, "enum": ["summarize", "full-text"], "default": "summarize" }
  },
  "triggers": [{ // Global triggers to start the guide
    "_id": false,
    "type": {
      "type": String,
      "enum": ["scroll-percentage", "element-click", "element-hover", "time-delay"],
      "required": true
    },
    "value": { // The value associated with the trigger type
      "type": String, // e.g., "50" for 50%, ".my-button" for a selector, "3000" for ms
      "required": true
    }
  }],
  "steps": [{ // The ordered sequence of actions and explanations
    "_id": ObjectId, // Unique ID for each step
    "order": { "type": Number, "required": true },
    "title": { "type": String, "required": true },
    "content": { // The text shown in the speech bubble (sanitized HTML)
      "type": String,
      "required": true
    },
    "target": {
      "selector": { "type": String, "required": true }, // CSS selector for the element
      "action": {
        "type": String,
        "enum": ["highlight", "click", "navigate"],
        "default": "highlight"
      },
      "highlight": { // Options for the highlight effect
        "padding": { "type": Number, "default": 10 },
        "shape": { "type": String, "enum": ["rect", "circle"], "default": "rect" }
      }
    },
    "animation": { // Character animation for this step
      "in": { "type": String, "default": "slide-in-left" },
      "out": { "type": String, "default": "slide-out-right" }
    }
  }],
  "createdAt": Date,
  "updatedAt": Date
}
```

-   **Indexes**:
    -   `{ "project": 1 }` - To quickly find all guides for a project.

---

#### 4. `analytic_events` Collection

Designed for high-volume writes. This collection will store raw event data coming from the SDK. Data can be aggregated later into summary collections for fast dashboard reporting. MongoDB's Time Series collections are a perfect candidate for this.

```typescript
// Recommended: Create as a Time Series Collection
// db.createCollection("analytic_events", {
//   timeseries: {
//     timeField: "timestamp",
//     metaField: "metadata",
//     granularity: "minutes"
//   }
// })

{
  "timestamp": Date, // The time the event occurred
  "metadata": { // Fields that are frequently queried
    "projectId": ObjectId,
    "guideId": ObjectId,
    "sessionId": String, // Unique identifier for a user session
    "eventType": {
      "type": String,
      "enum": [
        "guide:impression",  // Guide was loaded
        "trigger:activated", // A trigger condition was met
        "step:shown",        // A specific step was displayed
        "step:completed",    // User moved past a step
        "guide:completed"    // User finished the entire guide
      ]
    }
  },
  "details": { // Flexible field for any other event-specific data
    "stepId": ObjectId,
    "triggerType": String,
    "url": String, // The URL where the event occurred
    "userAgent": String
  }
}
```

-   **Indexes (auto-created by Time Series):**
    -   `{ "metadata.projectId": 1, "timestamp": 1 }`
    -   `{ "metadata.guideId": 1, "timestamp": 1 }`
    -   `{ "metadata.eventType": 1, "timestamp": 1 }`

This schema structure provides a solid and scalable foundation for the FloatyGuide platform.
