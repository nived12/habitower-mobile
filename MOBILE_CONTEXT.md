# Habitower Mobile - Context & Standards

## Project Info
**App:** Habitower (Mobile Client)
**Backend:** Rails API (Already fully implemented with `group_steps` and `challenge_templates`).
**Stack:** Expo (Managed), TypeScript, Expo Router, NativeWind.

## Architecture Patterns (Rails-Friendly)

### 1. Data Flow
* **API Layer (`src/services/api`):**
    * Pure Axios calls.
    * **Strict Rule:** No business logic here. Just `GET/POST` and return data.
    * *Naming:* `fetchActiveStack`, `postProgressLog`.
* **Query Layer (`src/hooks/queries`):**
    * Wraps API calls in `useQuery` (read) or `useMutation` (write).
    * **Keys:** Use arrays like `['group', id, 'stack']` for automatic cache invalidation.
    * *Example:* `const { data: stack } = useActiveStack(groupId);`

### 2. Authentication (JWT Bridge)
* **Storage:** `expo-secure-store`.
* **Interceptor Logic:**
    * The Rails API uses short-lived access tokens.
    * On `401 Unauthorized`, the client **MUST**:
        1.  Pause all outgoing requests.
        2.  Call `POST /api/v1/sessions/refresh` with the stored refresh token.
        3.  If successful: Save new token, retry original request.
        4.  If failed: Logout user (clear store) and redirect to `/sign-in`.

### 3. Styling (Tailwind/NativeWind)
* **Utilities:** Use `className` props.
* **Dark Mode:** Built-in. Use `dark:bg-slate-900`.
* **Safe Areas:** Always wrap screen content in `SafeAreaView` or handle padding manually if using a full-screen background.

### 4. Folder Structure
* `app/` -> Routes (Pages).
* `components/domain/` -> Feature widgets (e.g., `TowerVisualizer.tsx`).
* `components/ui/` -> Reusable atoms (e.g., `Button.tsx`).
* `stores/` -> Zustand global state (Auth, Theme).

## Type Definitions
* We must mirror the Rails schema.
* **User:** `{ id, email, username, avatar_url }`
* **GroupStep:** `{ id, title, position, requirements (json), status (completed/pending) }`
* **ProgressLog:** `{ id, value, proof_url, occurred_at }`
