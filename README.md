# Ngemi School ERP

Vue 3, Vite, Pinia, Vue Router, and Tailwind CSS frontend for the Ngemi v1 API (`https://api.ngemifinance.com`), designed with a calm sage-mint and ivory dashboard theme.

## Project Structure

```text
src/
├── components/
│   ├── BrandMark.vue        # Brand logo + wordmark
│   └── OtpInput.vue         # 6-digit OTP / TOTP input with paste support
├── layouts/
│   └── DashboardLayout.vue  # Sidebar, top greeting bar, search & profile shell
├── router/
│   └── index.js             # Routes & auth navigation guards
├── services/
│   ├── api.js               # Ngemi v1 API client, error mapping & token refresh
│   └── endpoints.js         # Authoritative GET/POST & auth registry from Postman
├── stores/
│   └── auth.js              # Pinia session store (Sponsor OTP & Console 2FA)
├── styles/
│   └── main.css             # Tailwind v4 theme tokens & calm card utilities
├── views/
│   ├── DashboardView.vue    # Themed dashboard skeleton & overview widgets
│   ├── LandingView.vue      # Public landing page & live school search
│   └── LoginView.vue        # Sponsor Email OTP + School/Staff Console login
├── App.vue
└── main.js
```

## Run Locally

```sh
npm install
npm run dev
```

Vite proxies `/api` requests to `https://api.ngemifinance.com` during development and preview (configured in `vite.config.js`). Copy `.env.example` to `.env.local` to override `NGEMI_API_TARGET` or set `VITE_NGEMI_API_BASE_URL`.

## Authentication Flows Implemented

- **Sponsor / Parent (Email OTP)**:
  1. Requests a 6-digit code via `ngemi.api.v1.auth.request_otp`.
  2. Verifies the code via `ngemi.api.v1.auth.verify_otp`.
  3. Prompts first-time sponsors (`profile_complete === false`) to complete their profile via `ngemi.api.v1.sponsors.update_profile`.
- **School & Staff Console**:
  - Signs in via `ngemi.api.v1.admin_auth.login` and supports 2FA authenticator verification via `ngemi.api.v1.admin_auth.verify_login`.
- Sessions persist in `localStorage` and refresh automatically via `auth.refresh_token` / `admin_auth.refresh_token`.
