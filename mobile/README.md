# Track mobile app

## Get started

Install dependencies from the repository root and start Expo:

```bash
npm install
npm run dev:mobile
```

Scan the terminal QR code with Expo Go on a phone, or press `a` to open an Android emulator. The phone and development computer should be on the same network. On Windows, use Expo Go for iOS device previews; the iOS simulator requires macOS.

This is the initial app shell only. It does not yet connect to the API or contain customer login, signup, or trail features.

Routes live in `src/app/` and use Expo Router.

## Checks

```bash
npm run typecheck:mobile
npm run lint --workspace=mobile
npm run build:mobile
```
