# Habitower Mobile - Setup Instructions

## Installation Commands

Run these commands in order to complete the setup:

```bash
# Install all dependencies
npm install

# Or if you prefer yarn
yarn install
```

## Project Structure

The project has been initialized with the following structure:

```
src/
├── app/                    # Expo Router pages
│   ├── _layout.tsx        # Root layout with providers
│   └── index.tsx          # Home screen
├── components/
│   ├── ui/                # Reusable UI components
│   └── domain/            # Feature-specific components
├── services/
│   └── api/
│       └── client.ts      # Axios instance with 401 interceptor
├── hooks/
│   └── queries/           # React Query hooks
├── stores/                # Zustand stores
├── types/                 # TypeScript type definitions
└── lib/
    └── utils.ts           # Utility functions (cn helper)
```

## Key Features Implemented

1. **API Client** (`src/services/api/client.ts`):
   - Axios instance configured with base URL
   - Request interceptor adds access token from secure store
   - Response interceptor handles 401 errors:
     - Pauses all outgoing requests during refresh
     - Calls `/api/v1/sessions/refresh` endpoint
     - Retries original request on success
     - Logs out user on refresh failure

2. **Root Layout** (`src/app/_layout.tsx`):
   - Wrapped in `QueryClientProvider` for React Query
   - Wrapped in `SafeAreaProvider` for safe area handling
   - Configured with Expo Router Stack

3. **Tailwind Configuration**:
   - Configured to scan `./src/**/*.{ts,tsx}`
   - NativeWind preset included
   - Dark mode support enabled

## Environment Variables

Create a `.env` file in the root directory:

```
EXPO_PUBLIC_API_URL=http://localhost:3000
```

Or set it in your environment before running the app.

## Testing on a physical device (e.g. iPhone with Expo Go)

On a real device, `localhost` is the device itself, so the app cannot reach your Mac’s Rails server. Use your Mac’s LAN IP instead.

1. **Find your Mac’s IP** (same Wi‑Fi as the iPhone):
   ```bash
   ipconfig getifaddr en0
   ```
   Example: `192.168.1.5`

2. **Point the app at your Mac:** In `habitower-mobile/.env` set:
   ```
   EXPO_PUBLIC_API_URL=http://YOUR_MAC_IP:3000
   ```
   Example: `EXPO_PUBLIC_API_URL=http://192.168.1.5:3000`

3. **Let Rails accept network connections** (in `habitower-be`):
   ```bash
   bundle exec rails s -b 0.0.0.0
   ```
   This binds Rails to all interfaces so the iPhone can reach it.

4. **Restart Expo** so it picks up the new env (Expo reads env at build time):
   ```bash
   cd habitower-mobile && npx expo start
   ```
   Then open the project on your iPhone again (e.g. scan QR code). Login should hit your Rails server.

## Next Steps

1. Run `npm install` to install all dependencies
2. Create your API service functions in `src/services/api/`
3. Create React Query hooks in `src/hooks/queries/`
4. Set up Zustand stores in `src/stores/`
5. Define TypeScript types in `src/types/`
