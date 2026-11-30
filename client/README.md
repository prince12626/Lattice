# Lattice dashboard

Next.js dashboard for the LLM gateway. It supports Better Auth sign-in, provider management, gateway API keys, and an OpenAI-compatible chat playground.

## Run locally

1. Start the backend from `../server` and set `FRONTEND_ORIGIN=http://localhost:3000` in its environment.
2. Copy `.env.example` to `.env.local` if the backend is not available at `http://127.0.0.1:4000`.
3. Start the dashboard:

   ```bash
   npm install
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000), create an account or sign in, connect a provider, and create a gateway key.

The gateway key is only displayed once. Keep it available for the playground, which sends requests to the backend's `/v1/chat/completions` endpoint.

## Frontend structure

- `app/` contains the root route, document layout, and global design tokens/styles.
- `components/layout/` contains the authenticated workspace shell, navigation, and header.
- `components/pages/` contains the overview, provider management, API keys, and playground screens.
- `components/providers/`, `components/tokens/`, `components/auth/`, and `components/ui/` contain focused forms and reusable interface elements.
- `components/portal-provider.tsx` owns session and workspace state; `lib/api.ts` and `lib/types.ts` keep API transport and contracts separate from presentation.

The dashboard uses `NEXT_PUBLIC_API_URL` for the backend origin. The checked-in `.env.example` points to `http://127.0.0.1:4000`; when the variable is omitted, the dashboard uses the hosted Lattice API.
