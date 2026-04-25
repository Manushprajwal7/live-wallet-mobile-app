# LiveWallet

Biometric disaster-aid disbursement app. Built for the **Athernex** hackathon.

**Your heartbeat is your key.**

LiveWallet anchors a Polygon wallet to a living human via fingerprint + pulse + GPS + PIN. The same four signals are required to claim stablecoin aid — no paperwork, no duplicate claims, no middlemen.

---

## Tech stack

- **React Native** (Expo managed workflow, SDK 51)
- **expo-router** — file-based navigation
- **NativeWind** + custom theme tokens (`lib/theme.ts`)
- **react-native-reanimated** — ECG waveform, sonar rings, PIN dot spring, particle bursts
- **expo-local-authentication** — fingerprint / Face ID
- **expo-camera** — QR scanning
- **expo-location** — GPS capture
- **expo-haptics** — tactile feedback on every major beat
- **react-native-ble-plx** — ESP32 pulse sensor (auto-falls back to simulation)
- **ethers v6** — Polygon wallet keygen + balance reads
- **react-native-qrcode-svg** — wallet QR display
- **AsyncStorage** — local state + offline claim/register queue
- **axios** — backend API

---

## Project structure

```
app/
  _layout.tsx                 root theme + fonts + nav
  index.tsx                   landing screen
  (auth)/
    _layout.tsx
    role-select.tsx           Register or Claim
  (register)/                 5-step onboarding
    _layout.tsx
    step1-fingerprint.tsx
    step2-pulse.tsx
    step3-location.tsx
    step4-pin.tsx
    step5-confirm.tsx
  (claim)/                    5-step disbursement
    _layout.tsx
    step1-scan.tsx
    step2-fingerprint.tsx
    step3-pulse.tsx
    step4-pin.tsx
    step5-result.tsx

components/                   shared UI
hooks/                        useBiometric / usePulse / useWallet / useLocation
lib/                          wallet / storage / bluetooth / api / theme / haptics
```

> `components/`, `hooks/`, and `lib/` live at project root (not inside `app/`) so expo-router does not try to treat them as routes.

---

## Setup

```bash
npm install
cp .env.example .env        # then tweak values
npx expo start
```

Press `i` for iOS simulator, `a` for Android emulator, or scan the QR with **Expo Go** on a real device.

### Environment variables

Create `.env` from `.env.example`:

| Variable | Purpose | Default |
|---|---|---|
| `EXPO_PUBLIC_API_URL` | Backend base URL | `http://localhost:3001` |
| `EXPO_PUBLIC_MOCK` | `true` → bypass BLE and always simulate pulse | `true` |
| `EXPO_PUBLIC_POLYGONSCAN_BASE` | Explorer link base | `https://polygonscan.com` |

Because Expo inlines `EXPO_PUBLIC_*` at build time, restart the dev server after changing them.

---

## Backend contract

The app expects a dashboard backend on `EXPO_PUBLIC_API_URL`.

### `POST /api/register`
```json
{ "walletAddress": "0x…", "compositeHash": "0x…", "latitude": 12.97, "longitude": 77.59, "timestamp": 1714000000000 }
```
Response: `{ walletAddress, sbtTokenId?, registeredAt }`

### `POST /api/claim`
```json
{ "walletAddress": "0x…", "compositeHash": "0x…" }
```
Response: `{ txHash, amount, asset, explorerUrl?, balance? }`
Error code `ALREADY_CLAIMED` (or any `"already"` string in `error`) is rendered as the "claimed this round" failure screen.

### `GET /api/status/:walletAddress`
Response: `{ registered, claimed, lastClaimedAt?, nextRoundAt? }`

### Offline / server unreachable

Every network call is wrapped. On network/timeout errors:
- `/api/register` → queues to `lw:register:queue:v1` and shows **"Queued for sync"** on the success screen.
- `/api/claim` → queues to `lw:claim:queue:v1` and shows an amber "Queued for sync" state on step 5.

---

## Demo mode (no hardware)

Set `EXPO_PUBLIC_MOCK=true` (default). Then:
- The BLE scanner short-circuits and returns `found: false`, triggering the simulation branch which generates a plausible 60–90 bpm reading + SHA256 signature.
- If the device has no biometric hardware or no enrolled fingerprint, a **Run Demo Scan** button appears in its place.
- The camera still needs real permission — on simulators without a camera, use **"Enter Manually"** on the scan screen and paste any valid `0x…` address.

To run with actual hardware later, set `EXPO_PUBLIC_MOCK=false` and pair a device advertising as `LiveWallet`.

---

## Identity math

```
biometricToken = SHA256("bio:" + ts + ":" + entropy)   // from OS biometric success
bpmSignature   = SHA256("pulse:" + bpm + ":" + ts)      // from ESP32 or simulator
pinHash        = SHA256("livewallet-v1:" + pin)
compositeHash  = SHA256(biometricToken + ":" + bpmSignature + ":" + pinHash)
```

Only the `compositeHash`, `walletAddress`, and (for registration) coarse GPS ever leave the device. Raw biometrics never do.

---

## Animation inventory

| File | Animation |
|---|---|
| `components/PulseAnimation.tsx` | Scrolling ECG trace with beat-synced heart scale |
| `components/BiometricCard.tsx` | Three expanding sonar rings + shimmering fingerprint |
| `components/PinPad.tsx` | Spring dot fill + error shake |
| `components/SuccessCheck.tsx` | Reanimated stroke draw for check / cross |
| `components/LoadingRing.tsx` | Rotating amber arc |
| `components/QRDisplay.tsx` | Scale + fade reveal |
| `components/ParticleField.tsx` | Amber particle rise |
| `app/(register)/step3-location.tsx` | Drop-in pin + dual ripple |

---

## Development notes

- **Expo Go compatible.** No native modules requiring a custom dev client are required *for demo mode*. `react-native-ble-plx` only loads lazily when `EXPO_PUBLIC_MOCK !== "true"`; if you want real BLE, you'll need a dev build (`npx expo prebuild`).
- **Dark-first.** The app is locked to dark mode via `app.json` (`userInterfaceStyle: "dark"`).
- **Fonts.** Space Grotesk (headings) + DM Sans (body) load at root via `@expo-google-fonts`. A blank screen renders until fonts are ready.

---

## Acknowledgements

Built with care for people who need aid and an unwillingness to let bureaucracy gatekeep survival.
