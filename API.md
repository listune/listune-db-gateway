# Listune API Endpoint Documentation

## Authentication

All endpoints under `/v1/*` (except `/v1/health`) require the admin secret.

### Headers

Provide the secret in one of these headers:

```
Authorization: Bearer YOUR_ADMIN_SECRET
```

or

```
x-admin-secret: YOUR_ADMIN_SECRET
```

### Error: Missing Auth

```json
{
  "success": false,
  "error": {
    "code": "AUTH_MISSING",
    "message": "Authentication required. Provide Authorization: Bearer <secret> header."
  }
}
```

**HTTP Status**: `401`

### Error: Invalid Auth

```json
{
  "success": false,
  "error": {
    "code": "AUTH_INVALID",
    "message": "Invalid authentication credentials."
  }
}
```

**HTTP Status**: `403`

---

## Response Format

### Success

```json
{
  "success": true,
  "data": { ... }
}
```

### Success (Paginated)

```json
{
  "success": true,
  "data": [ ... ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "hasMore": true
  }
}
```

### Error

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message"
  }
}
```

---

## Pagination

Endpoints returning lists support pagination via query parameters:

| Parameter | Type   | Default | Max | Description       |
| --------- | ------ | ------- | --- | ----------------- |
| `page`    | number | 1       | —   | Page number       |
| `limit`   | number | 20      | 100 | Items per page    |

Example:

```
GET /v1/users/123456789/liked-songs?page=2&limit=10
```

---

## Rate Limiting

| Header                 | Description                        |
| ---------------------- | ---------------------------------- |
| `X-RateLimit-Limit`    | Max requests per window            |
| `X-RateLimit-Remaining`| Remaining requests                 |
| `X-RateLimit-Reset`    | Unix timestamp when window resets  |

Default: **100 requests per minute per IP**.

When exceeded:

```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMITED",
    "message": "Too many requests. Please try again later."
  }
}
```

**HTTP Status**: `429`

---

## Endpoints

### Public

#### `GET /health`

Health check endpoint.

```bash
curl http://localhost:3001/health
```

**Response:**

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "timestamp": "2025-01-15T12:00:00.000Z",
    "version": "1.0.0",
    "database": {
      "status": "connected",
      "latencyMs": 3
    }
  }
}
```

#### `GET /v1/health`

Same as `/health`.

---

### Schema Discovery

#### `GET /v1/schema/tables`

List all known Listune database tables with status.

```bash
curl -H "Authorization: Bearer YOUR_ADMIN_SECRET" \
  http://localhost:3001/v1/schema/tables
```

**Response:**

```json
{
  "success": true,
  "data": {
    "tables": [
      { "name": "LikedSongs", "rowCount": 42, "exists": true },
      { "name": "UserStatistics", "rowCount": 150, "exists": true },
      { "name": "playlist", "rowCount": 23, "exists": true }
    ]
  }
}
```

#### `GET /v1/schema/tables/:table`

Get detailed info for a specific table.

```bash
curl -H "Authorization: Bearer YOUR_ADMIN_SECRET" \
  http://localhost:3001/v1/schema/tables/LikedSongs
```

**Response:**

```json
{
  "success": true,
  "data": {
    "name": "LikedSongs",
    "exists": true,
    "rowCount": 42,
    "columns": [
      { "name": "id", "type": "varchar(255)", "nullable": false, "key": "PRI", "defaultValue": null, "extra": "" },
      { "name": "value", "type": "text", "nullable": true, "key": "", "defaultValue": null, "extra": "" }
    ],
    "sampleKeys": ["176144329046360064", "928711702596423740"]
  }
}
```

---

### Users

#### `GET /v1/users/:userId`

Get user profile.

```bash
curl -H "Authorization: Bearer YOUR_ADMIN_SECRET" \
  http://localhost:3001/v1/users/176144329046360064
```

**Response:**

```json
{
  "success": true,
  "data": {
    "userId": "176144329046360064",
    "firstLogin": 1700000000000,
    "lastLogin": 1705000000000,
    "loginCount": 15
  }
}
```

#### `GET /v1/users/:userId/stats`

Get user listening statistics with top tracks and artists.

```bash
curl -H "Authorization: Bearer YOUR_ADMIN_SECRET" \
  http://localhost:3001/v1/users/176144329046360064/stats
```

**Response:**
*(Note: Missing data tables or invalid schema gracefully return fallback values like `0` or empty arrays).*

```json
{
  "success": true,
  "data": {
    "userId": "176144329046360064",
    "username": "lrmn7",
    "displayName": "L RMN",
    "avatarURL": "https://cdn.discordapp.com/avatars/...",
    "totalSongsPlayed": 1234,
    "listenTimeMs": 86400000,
    "topTracks": [
      {
        "name": "Song Title",
        "count": 50,
        "artworkUrl": "https://...",
        "trackUrl": "https://..."
      }
    ],
    "topArtists": [
      {
        "name": "Artist Name",
        "count": 100,
        "artworkUrl": "https://...",
        "artistUrl": "https://..."
      }
    ]
  }
}
```

#### `GET /v1/users/:userId/history`

Get user listening history (paginated).

```bash
curl -H "Authorization: Bearer YOUR_ADMIN_SECRET" \
  "http://localhost:3001/v1/users/176144329046360064/history?page=1&limit=10"
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "title": "Song Title",
      "uri": "https://open.spotify.com/track/...",
      "author": "Artist",
      "thumbnail": "https://...",
      "length": 240000,
      "playedAt": 1705000000000
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "hasMore": true
  }
}
```

---

### Liked Songs / Artists / Albums

#### `GET /v1/users/:userId/liked-songs`

Get user's liked songs (paginated).

```bash
curl -H "Authorization: Bearer YOUR_ADMIN_SECRET" \
  "http://localhost:3001/v1/users/176144329046360064/liked-songs?page=1&limit=20"
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "title": "Loved Song",
      "uri": "https://...",
      "author": "Artist",
      "thumbnail": "https://...",
      "length": 180000,
      "likedAt": 1705000000000
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 50,
    "hasMore": true
  }
}
```

#### `GET /v1/users/:userId/liked-artists`

Get user's liked artists (paginated).

```bash
curl -H "Authorization: Bearer YOUR_ADMIN_SECRET" \
  "http://localhost:3001/v1/users/176144329046360064/liked-artists?page=1&limit=20"
```

#### `GET /v1/users/:userId/liked-albums`

Get user's liked albums (paginated).

```bash
curl -H "Authorization: Bearer YOUR_ADMIN_SECRET" \
  "http://localhost:3001/v1/users/176144329046360064/liked-albums?page=1&limit=20"
```

---

### Playlists

#### `GET /v1/users/:userId/playlists`

Get user's playlists (paginated, summary without tracks).

```bash
curl -H "Authorization: Bearer YOUR_ADMIN_SECRET" \
  "http://localhost:3001/v1/users/176144329046360064/playlists?page=1&limit=10"
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "playlist-uuid",
      "name": "My Favorites",
      "owner": "176144329046360064",
      "trackCount": 25,
      "private": false,
      "created": 1700000000000,
      "description": "Best songs ever"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 5,
    "hasMore": false
  }
}
```

#### `GET /v1/playlists/:playlistId`

Get a specific playlist with full tracks.

```bash
curl -H "Authorization: Bearer YOUR_ADMIN_SECRET" \
  http://localhost:3001/v1/playlists/playlist-uuid
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "playlist-uuid",
    "name": "My Favorites",
    "owner": "176144329046360064",
    "tracks": [
      {
        "title": "Song",
        "uri": "https://...",
        "length": 200000,
        "thumbnail": "https://...",
        "author": "Artist"
      }
    ],
    "private": false,
    "created": 1700000000000,
    "description": "Best songs ever"
  }
}
```

---

### Premium

#### `GET /v1/users/:userId/premium`

Get user premium status (checks legacy codes, Patreon, Ko-fi).

```bash
curl -H "Authorization: Bearer YOUR_ADMIN_SECRET" \
  http://localhost:3001/v1/users/176144329046360064/premium
```

**Response (premium user):**

```json
{
  "success": true,
  "data": {
    "userId": "176144329046360064",
    "isPremium": true,
    "plan": "Patreon Tier 1",
    "expiresAt": 1710000000000,
    "source": "patreon"
  }
}
```

**Response (free user):**

```json
{
  "success": true,
  "data": {
    "userId": "176144329046360064",
    "isPremium": false,
    "plan": "Free",
    "expiresAt": null,
    "source": "none"
  }
}
```

---

### Guilds

#### `GET /v1/guilds/:guildId`

Get guild overview (basic info, stats summary, premium status).

```bash
curl -H "Authorization: Bearer YOUR_ADMIN_SECRET" \
  http://localhost:3001/v1/guilds/419815588198875156
```

**Response:**

```json
{
  "success": true,
  "data": {
    "guildId": "419815588198875156",
    "guildName": "My Server",
    "listenTimeMs": 5400000,
    "tracksPlayed": 500,
    "updatedAt": 1705000000000,
    "isPremium": false,
    "premiumPlan": "Free"
  }
}
```

#### `GET /v1/guilds/:guildId/stats`

Get guild listening statistics.

```bash
curl -H "Authorization: Bearer YOUR_ADMIN_SECRET" \
  http://localhost:3001/v1/guilds/419815588198875156/stats
```

**Response:**

```json
{
  "success": true,
  "data": {
    "guildId": "419815588198875156",
    "listenTimeMs": 5400000,
    "tracksPlayed": 500,
    "updatedAt": 1705000000000,
    "topTracks": [ ... ],
    "topArtists": [ ... ]
  }
}
```

#### `GET /v1/guilds/:guildId/history`

Get guild listening history (paginated).

```bash
curl -H "Authorization: Bearer YOUR_ADMIN_SECRET" \
  "http://localhost:3001/v1/guilds/419815588198875156/history?page=1&limit=20"
```

#### `GET /v1/guilds/:guildId/premium`

Get guild premium status.

```bash
curl -H "Authorization: Bearer YOUR_ADMIN_SECRET" \
  http://localhost:3001/v1/guilds/419815588198875156/premium
```

---

### Global Stats

#### `GET /v1/stats/global`

Get aggregated global statistics (cached for 60s).

```bash
curl -H "Authorization: Bearer YOUR_ADMIN_SECRET" \
  http://localhost:3001/v1/stats/global
```

**Response:**

```json
{
  "success": true,
  "data": {
    "globalListenTimeMs": 86400000000,
    "globalTracksPlayed": 500000,
    "totalGuilds": 150,
    "topGuilds": [
      { "guildId": "...", "tracksPlayed": 5000, "listenTimeMs": 1800000000 }
    ],
    "topTracks": [
      { "trackId": "...", "name": "Popular Song", "count": 1000, ... }
    ],
    "topArtists": [
      { "artistId": "...", "name": "Popular Artist", "count": 2000, ... }
    ]
  }
}
```

---

### Widget

#### `GET /v1/widget/users/:userId`

Compact user summary designed for external widgets/embeds.

```bash
curl -H "Authorization: Bearer YOUR_ADMIN_SECRET" \
  http://localhost:3001/v1/widget/users/176144329046360064
```

**Response:**
*(Note: If a specific stat table like `PlayedSongUser` or `LikedSongs` is missing or missing the `value` column, the API gracefully defaults those stats to `0` or `null` rather than throwing an error).*

```json
{
  "success": true,
  "data": {
    "userId": "176144329046360064",
    "displayName": "L RMN",
    "avatarURL": "https://cdn.discordapp.com/avatars/...",
    "tracksPlayed": 1234,
    "listenTime": "24h 0m",
    "listenTimeMs": 86400000,
    "likedSongs": 50,
    "totalPlaylists": 5,
    "premiumStatus": "Patreon Tier 1"
  }
}
```

---

## Error Codes

| Code                   | Status | Description                                |
| ---------------------- | ------ | ------------------------------------------ |
| `AUTH_MISSING`         | 401    | No auth header provided                    |
| `AUTH_INVALID`         | 403    | Wrong admin secret                         |
| `INVALID_USER_ID`     | 400    | Bad Discord user ID format                 |
| `INVALID_GUILD_ID`    | 400    | Bad Discord guild ID format                |
| `INVALID_PAGINATION`  | 400    | Bad page/limit values                      |
| `INVALID_PLAYLIST_ID` | 400    | Bad playlist ID                            |
| `USER_NOT_FOUND`      | 404    | User not in database                       |
| `PLAYLIST_NOT_FOUND`  | 404    | Playlist not found                         |
| `TABLE_NOT_ALLOWED`   | 404    | Table not in allowlist                     |
| `TABLE_NOT_FOUND`     | 404    | Table doesn't exist in database            |
| `DATABASE_UNAVAILABLE`| 503    | Cannot connect to database                 |
| `DATABASE_ERROR`      | 503    | Database access/config error               |
| `IP_FORBIDDEN`         | 403    | IP not in ALLOWED_IPS allowlist             |
| `RATE_LIMITED`         | 429    | Too many requests                          |
| `PAYLOAD_TOO_LARGE`   | 413    | Request body exceeds 1MB                   |
| `NOT_FOUND`           | 404    | Route not found                            |
| `INTERNAL_ERROR`      | 500    | Unexpected server error                    |

---

## Security Notes

- All curl examples use `YOUR_ADMIN_SECRET` **never use real secrets in documentation or commit them**.
- CORS only protects browser requests. Admin secret is required for all API access.
- Optional IP allowlist via `ALLOWED_IPS` env var (comma-separated). When configured, only listed IPs can access protected endpoints. IP check runs before auth.
- The API never returns database passwords, user tokens, or internal connection details.
- Schema endpoints only expose table structure, not user data values.
- User profile responses strip `accessToken` and `refreshToken` fields.
- Premium responses strip payment details, emails, and Ko-fi transaction IDs.
