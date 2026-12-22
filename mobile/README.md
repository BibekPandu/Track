# Track mobile app

## Get started

Install dependencies from the repository root and start Expo:

```bash
npm install
npm run dev:mobile
```

Scan the terminal QR code with Expo Go on a phone, or press `a` to open an Android emulator. The phone and development computer should be on the same network. On Windows, use Expo Go for iOS device previews; the iOS simulator requires macOS.

## Connect to the local API

The mobile app makes real HTTP requests to the Track backend through `src/lib/api/client.ts`; it does not mock authentication. Set `EXPO_PUBLIC_API_BASE_URL` to the backend origin and API prefix, for example `http://<COMPUTER_LAN_IP>:3000/api/v1`.

1. Copy the example environment file and set the API URL:

   ```powershell
   Copy-Item mobile\.env.example mobile\.env.local
   ```

   Find the computer's LAN IP with `ipconfig`. For an Android emulator, use `http://10.0.2.2:3000/api/v1`; for Expo Go on a physical phone, use the computer's LAN IP and keep both devices on the same Wi-Fi network. Do not use `localhost` on a physical phone.

2. Start the database and backend from the repository root:

   ```bash
   npm run db:up
   npm run dev:backend
   ```

3. In another terminal, start Expo:

   ```bash
   npm run dev:mobile
   ```

4. Scan the QR code in Expo Go. Choose **Create an account** to register, or sign in with an existing customer account.

The customer auth flow calls these backend endpoints:

| Mobile action | Backend endpoint |
| --- | --- |
| Sign in | `POST /auth/login` |
| Register: request code, verify code, create account | `POST /auth/signup/request-otp`, `POST /auth/signup/verify-otp`, `POST /auth/signup` |
| Recover password: request code, verify code, set password | `POST /auth/forgot-password/request-otp`, `POST /auth/forgot-password/verify-otp`, `POST /auth/forgot-password/reset` |
| Restore session and fetch current user | `POST /auth/refresh`, `GET /auth/me` |
| Sign out this device or all devices | `POST /auth/logout`, `POST /auth/logout-all` |
| Change password | `POST /auth/password/change` |

These are customer flows and use a Nepali mobile number. The seed command creates an administrator, not a customer; create a customer through the registration screen. The current backend does not send SMS: in development, `SMS_PROVIDER=console` prints codes in the backend terminal (`[dev sms] verification code ...`). A real SMS gateway must be implemented in the backend before customers can receive codes on their phones.

New passwords must be 8 to 128 characters and contain at least one letter and one number. The backend enforces this policy as well as validating the OTP and signup/reset token.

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

- `src/features/auth/components/` contains login, registration, password recovery/change, and session-status screens.
- `src/features/auth/components/OtpCodeInput.tsx` displays six round code slots and accepts pasted codes with spaces or separators.
- `src/features/auth/hooks/` coordinates form submission and loading/error state.
- `src/features/auth/services/` maps customer auth actions to the backend endpoints listed above.
- `src/features/auth/utils/` normalizes Nepali customer phone numbers to the backend's E.164 format.
- `src/app/home.tsx` renders the authenticated Explore-first home; `src/features/home/` contains its navigation and empty-state components.
- `src/lib/api/` handles the API base URL, response envelopes, and typed errors.
- `src/lib/auth/` restores sessions and stores refresh tokens with SecureStore.

The home navigation is ready, but trail discovery and GPS recording are not yet integrated in the mobile client. The Explore, Recordings, and Saved trails screens therefore show honest empty states, and the center action explains that recording is not connected yet.
Sign-out actions ask for confirmation, and successful or failed auth requests show the backend's response message in a dismissible toast. Auth forms remain scrollable with the keyboard open; dragging the form does not dismiss the keyboard.

## Checks

```bash
npm run typecheck:mobile
npm run lint --workspace=mobile
npm test --workspace=mobile
npm run build:mobile
```
