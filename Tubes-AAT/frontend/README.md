# LAPOR-KU Frontend

React + TypeScript application implementing the Citizen Reporting System.

## 🚀 Getting Started

### 1. Requirements

- Node.js / Bun
- Backend services running through Kong API Gateway (`make up`)

### 2. Installation

```bash
npm install
# or
bun install
```

### 3. Environment Setup

Create a `.env` file from `.env.example`:

```bash
cp .env.example .env
```

Default: `VITE_API_BASE_URL=http://localhost:8000`

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## ⚙️ SDK & API Integration

We use a generated SDK to ensure type safety between the frontend and backend.

### Syncing the SDK

If the backend API changes, you must update the SDK:

```bash
# Update all services
npm run update-api:all

# Or update a specific service
npm run update-api:auth
npm run update-api:department
npm run update-api:media
```

### Using the SDK in Code

The generated SDK is located in `sdk/{service}`. It includes a pre-configured Axios client with:

- **JWT Persistence**: Automatically attaches `Bearer {token}` from cookies.
- **Auto-Refresh**: Automatically handles 401 errors by calling the refresh token endpoint.

Example usage:

```typescript
import { postApiAuthLogin } from '@/sdk/auth/sdk.gen';

const handleLogin = async data => {
  const response = await postApiAuthLogin({ body: data });
  if (response.data?.success) {
    // User is now logged in, cookies are set automatically
  }
};
```

---

## 🏗️ Tech Stack

- **Framework**: React 18 + Vite
- **State Management**: Redux Toolkit
- **HTTP Client**: Axios (via @hey-api/client-axios)
- **Validation**: Zod (via SDK generation)
- **Styling**: Tailwind CSS + Shadcn UI
- **Icons**: Lucide React

## 📁 Project Structure

- `src/features`: Feature-based modules (auth, citizen, admin, officer).
- `src/store`: Global state management.
- `src/components/ui`: Reusable UI components.
- `src/lib`: Shared utilities and constants.
- `sdk/`: Generated API clients for each service.
- `scripts/`: SDK update automation scripts.

## 🔐 Authentication Flow

1. Login -> Token saved in cookies (`auth_token`, `refresh_token`).
2. Interceptor attaches `auth_token` to all requests.
3. If `auth_token` expires (401), interceptor calls refresh endpoint.
4. If refresh fails, user is redirected to `/login`.
