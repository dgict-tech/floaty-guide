# FloatyGuide Backend API

## Quick Start

### Prerequisites
- Node.js 20+
- pnpm 8+
- MongoDB 7.0+
- Redis 7+

### Development Setup

```bash
# Install dependencies from root
pnpm install

# Start development server
pnpm dev:api

# Or with Docker
docker-compose up mongodb redis
pnpm --filter api dev
```

### Environment Variables

Copy `.env.example` to `.env` and update:

```bash
# Database
MONGODB_URI=mongodb://localhost:27017/floatyguide

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-secure-secret-key
JWT_REFRESH_SECRET=your-secure-refresh-key
```

## API Endpoints

### Authentication (`/v1/auth`)
- `POST /register` - Register new user
- `POST /login` - Login user
- `POST /refresh` - Refresh access token
- `GET /me` - Get current user profile

### Users (`/v1/users`)
- `GET /me` - Get profile
- `PUT /me` - Update profile
- `DELETE /me` - Delete account
- `GET /me/projects` - List user projects

### Projects (`/v1/projects`)
- `POST /` - Create new project
- `GET /` - List user's projects
- `GET /:id` - Get project details
- `PUT /:id` - Update project
- `DELETE /:id` - Delete project

### Guides (`/v1/guides`)
- `POST /` - Create new guide
- `GET /:id` - Get guide details
- `GET /project/:projectId` - List guides for project
- `PUT /:id` - Update guide
- `DELETE /:id` - Delete guide
- `POST /:id/publish` - Publish guide

### Analytics (`/v1/analytics`)
- `POST /ingest` - Ingest events (public, async)
- `GET /metrics/:projectId` - Get project metrics
- `GET /summaries/:projectId` - Get daily summaries

### SDK Configuration (`/v1`)
- `GET /sdk/:projectId` - Get guide config (public)
- `POST /sdk/validate-key` - Validate API key (public)
- `GET /sdk/assets` - Get CDN assets manifest (public)

## Database Schema

See [DATABASE_SCHEMA.md](../../DATABASE_SCHEMA.md) for complete schema documentation.

### Key Collections:
- `users` - User accounts and profiles
- `projects` - Website installations
- `guides` - Guide configurations
- `analytic_events` - Raw event data (time-series)
- `analytics_summaries` - Pre-aggregated metrics
- `api_keys` - Project API keys

## Architecture

### Modules
- **Auth** - JWT authentication and user validation
- **Users** - User profile management
- **Projects** - Project CRUD and ownership validation
- **Guides** - Guide configuration management
- **Analytics** - Event ingestion and metrics aggregation
- **SDK** - Public SDK configuration endpoints

### Database Layer
- MongoDB with Mongoose ODM
- Indexes on frequently queried fields
- TTL indexes for automatic data cleanup

### Cache Layer
- Redis for guide config caching (24h TTL)
- Redis queues for async event processing
- Analytics batching (100 events per batch)

### Performance Optimizations
- Database connection pooling (50 max, 10 min)
- Request validation pipelines
- Async event processing with Redis queues
- Pre-aggregated analytics summaries
- Request rate limiting

## Testing

```bash
# Run unit tests
pnpm --filter api test

# Watch mode
pnpm --filter api test:watch

# Coverage report
pnpm --filter api test:cov
```

## Deployment

### Docker
```bash
docker build -f apps/api/Dockerfile -t floatyguide-api .
docker run -p 3000:3000 \
  -e MONGODB_URI=mongodb://... \
  -e REDIS_HOST=redis \
  floatyguide-api
```

### Railway / AWS
1. Set environment variables
2. Deploy docker image
3. Connect MongoDB and Redis services
4. Run migrations if needed

## Security Considerations

✅ Password hashing with bcrypt
✅ JWT token validation
✅ API key hashing
✅ Input validation with class-validator
✅ CORS configuration
✅ Rate limiting on endpoints
✅ MongoDB user permissions
✅ API key origin validation (planned)

## Performance Targets

- ✅ API latency < 100ms (p95)
- ✅ Guide configuration lookup < 50ms (cached)
- ✅ Analytics ingest < 200ms (async queue)
- ✅ Database connections pooled
- ✅ Memory usage < 200MB baseline

## Monitoring & Logging

```typescript
import { Logger } from '@nestjs/common';

const logger = new Logger('MyModule');
logger.log('Info message');
logger.warn('Warning message');
logger.error('Error message');
```

## Troubleshooting

**MongoDB Connection Failed**
- Check MONGODB_URI format
- Verify MongoDB is running
- Check auth credentials

**Redis Connection Failed**
- Verify Redis is running on REDIS_HOST:REDIS_PORT
- Check firewall settings
- Test with: `redis-cli ping`

## Contributing

Follow existing patterns:
- Use NestJS modules for feature organization
- Implement services for business logic
- Use DTOs for API contracts
- Add validation to all inputs
