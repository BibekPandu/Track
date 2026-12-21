# Track mobile app

## Get started

Install dependencies from the repository root and start Expo:

```bash
npm install
npm run dev:mobile
```

Scan the terminal QR code with Expo Go on a phone, or press `a` to open an Android emulator. The phone and development computer should be on the same network. On Windows, use Expo Go for iOS device previews; the iOS simulator requires macOS.

## Connect to the local API

The mobile app needs a customer account that can sign in with a Nepali mobile number and password. The backend seed command creates an administrator, not a customer, so use an existing customer account. Signup and password recovery are not part of this login flow, and development OTP codes are logged by the backend rather than sent by SMS.

1. Copy the example environment file and set the API URL:

   ```powershell
   Copy-Item mobile\.env.example mobile\.env.local
   ```

   Set `EXPO_PUBLIC_API_BASE_URL` in `mobile\.env.local` to `http://<COMPUTER_LAN_IP>:3000/api/v1`. Find the computer's LAN IP with `ipconfig`. For an Android emulator, use `http://10.0.2.2:3000/api/v1`; for Expo Go on a physical phone, use the computer's LAN IP and keep both devices on the same Wi-Fi network. Do not use `localhost` on a physical phone.

2. Start the database and backend from the repository root:

   ```bash
   npm run db:up
   npm run dev:backend
   ```

3. In another terminal, start Expo:

   ```bash
   npm run dev:mobile
   ```

4. Scan the QR code in Expo Go and sign in with the customer account.

The refresh token is stored with Expo SecureStore; the short-lived access token stays in memory. The API client only sends the refresh token in the `X-Refresh-Token` header when refreshing or ending a session.

Routes live in `src/app/` and use Expo Router.

## Styling and form fields

The app uses NativeWind for Tailwind-style utility classes on React Native components. This is not browser Tailwind: NativeWind translates the classes into native styles. The shared palette is in `src/constants/theme.tokens.json` and is consumed by both NativeWind and the TypeScript theme.

Use `src/components/forms/TextField.tsx` for reusable labeled text inputs, validation messages, and accessory controls. Keep form screens inside a keyboard-aware scroll view so smaller devices and the on-screen keyboard do not hide fields or actions.

If NativeWind classes appear to have no effect after changing Babel or Metro configuration, stop the existing Expo server and restart it with a cleared cache:

```bash
npm run dev --workspace=mobile -- --clear
```

Then reopen the project in Expo Go using the new QR code. Metro must restart to load Babel and Metro configuration changes.

If VS Code reports `Cannot use JSX unless the '--jsx' flag is provided` or cannot find `expo/tsconfig.base`, open the repository root (`D:\Backend`) in VS Code, select **TypeScript: Select TypeScript Version** → **Use Workspace Version**, then run **TypeScript: Restart TS Server**. If the diagnostic remains, run **Developer: Reload Window**. The app config extends Expo's base TypeScript config and includes `nativewind-env.d.ts`; the root workspace dependencies provide Expo to the mobile workspace.

## Feature structure

- `src/features/auth/components/` contains the login and session-status screens.
- `src/features/auth/hooks/` coordinates form submission and loading/error state.
- `src/features/auth/services/` maps the login, refresh, current-user, and logout calls to backend endpoints.
- `src/features/auth/utils/` normalizes Nepali customer phone numbers to the backend's E.164 format.
- `src/lib/api/` handles the API base URL, response envelopes, and typed errors.
- `src/lib/auth/` restores sessions and stores refresh tokens with SecureStore.

## Checks

```bash
npm run typecheck:mobile
npm run lint --workspace=mobile
npm run build:mobile
```
