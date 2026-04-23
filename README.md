# TranslineRN

Mobile registration prototype built with React Native CLI (not Expo). Implements a 5-step flow for onboarding customers and carriers with RU/EN localization, form validation, client-side persistence, and no backend.

## Requirements

| Tool            | Version       |
|-----------------|---------------|
| Node            | ≥ 18 (tested 22.x) |
| JDK             | 17            |
| Android SDK     | Platform 35, build-tools 35.x |
| Yarn / npm      | Yarn 1.22 or npm 10 |
| Watchman (macOS)| latest (`brew install watchman`) |

Make sure `ANDROID_HOME` points at your Android SDK (`export ANDROID_HOME=$HOME/Library/Android/sdk` on macOS) and that `$ANDROID_HOME/platform-tools` is on `PATH`.

## Run on Android

```bash
yarn install
yarn start            # in one shell — starts Metro
yarn android          # in another — builds + installs to the running emulator/device
```

If Metro is already running in another terminal, `yarn android` will reuse it. A device must be listed by `adb devices` (emulator or physical device with USB debugging enabled).

## Run tests

```bash
yarn test             # jest — includes IIN checksum tests
yarn tsc --noEmit     # typecheck (strict mode)
yarn lint             # eslint
```

## Project structure

```
src/
├── app/
│   ├── navigation/        # RootNavigator, typed route param list
│   └── providers/         # Zustand store (with AsyncStorage persist), theme
├── entities/
│   └── user/              # Role, Profile, RegistrationForm, Citizenship types
├── features/
│   ├── auth/screens/      # PhoneScreen, RoleScreen, SmsScreen
│   ├── registration/
│   │   ├── model/         # zod schema factory (createRegistrationSchema)
│   │   └── screens/       # RegistrationScreen
│   └── profile/screens/   # ProfileScreen
└── shared/
    ├── hooks/             # useCountdown (clock-accurate)
    ├── i18n/              # i18next setup + ru.json / en.json
    ├── lib/               # iin, formatters
    ├── storage/           # typed AsyncStorage helpers
    └── ui/                # Button, Input, Card, OtpInput, DateField, Select, LanguageToggle, ScreenContainer
__tests__/
└── iin.test.ts            # IIN checksum unit tests
```

## Screens

1. **PhoneScreen** — masked phone input (`+7 (###) ###-##-##`). "Continue" is enabled only when the unmasked phone is 11 digits. On submit, a 1-second `setTimeout` mimics a server call and the user moves to role selection. Language toggle lives in the header.
2. **RoleScreen** — two cards (customer / carrier). Selection is highlighted and persisted in the Zustand store.
3. **SmsScreen** — 6-cell OTP input (custom, single hidden TextInput + 6 overlay cells). Correct code is `123456`; anything else shows a localized error. A 60-second resend timer is persisted as a timestamp (`resendAvailableAt`) so it survives app restart. On success, `navigation.reset` moves to the registration form so the user can't go back to the phone step.
4. **RegistrationScreen** — React Hook Form + zod (schema is a factory function recreated when the language changes). Carrier role adds three extra fields (license number, category, issue date). Draft auto-saves to AsyncStorage with a 500 ms debounce on every change, and "Save draft" flushes immediately. "Finish" writes the completed profile and clears the draft.
5. **ProfileScreen** — read-only view of all submitted data, with "Edit" returning to the form prefilled from the saved profile and "Log out" clearing profile + draft and resetting navigation to PhoneScreen.

## Key dependencies

| Package | Purpose |
|---|---|
| `@react-navigation/native` + `native-stack` | Typed stack navigation |
| `react-native-screens`, `react-native-safe-area-context` | Native-backed screens + safe area |
| `react-hook-form` + `zod` + `@hookform/resolvers` | Form state + validation |
| `react-i18next` + `i18next` | RU/EN localization |
| `@react-native-async-storage/async-storage` | Persistence |
| `react-native-mask-text` | Phone mask |
| `@react-native-community/datetimepicker` | DatePicker (imperative on Android, declarative on iOS) |
| `zustand` + `persist` middleware | App state, rehydrated on launch |

## Architectural notes

**Why Zustand, not Redux.** Global state is small (language, phone, role, draft, profile, resendAvailableAt) and no feature needs middleware or devtools. Zustand's `persist` middleware wires AsyncStorage in a single call and rehydrates before the app renders.

**Why zod schema is a factory.** Validation error messages are localized, so the schema closes over the current `t` function. Importing a module-level `const schema = z.object(...)` would freeze whichever language was active at first import. `createRegistrationSchema(t, role)` is re-memoized when `i18n.language` or `role` changes, so switching language mid-form updates error text without remounting the form.

**Startup routing.** `RootNavigator` picks its initial route from the (already-rehydrated) store:
- `profile` exists → open Profile
- `draft` exists and `phoneVerified` is true → open Registration (prefilled from draft)
- otherwise → open Phone

Rehydration is gated in `App.tsx`: a splash spinner renders until both the store (`hydrated`) and i18n (`i18nReady`) are ready, so no screen ever mounts with uninitialized text.

**Countdown persistence.** The resend timer stores a timestamp (`resendAvailableAt = Date.now() + 60_000`), not a remaining-seconds counter — so killing the app for 30 seconds and coming back correctly shows ~30 seconds left. `useCountdown` recomputes `secondsLeft = max(0, ceil((target - Date.now()) / 1000))` once per second.

**Phone storage.** The mask library returns both masked and unmasked strings; we validate and persist the 11-digit unmasked form and re-format it for display (`formatPhoneForDisplay`). The registration form shows it read-only.

**IIN checksum** (`src/shared/lib/iin.ts`) follows the Kazakhstani algorithm: two weighted sums with fallback weights if the first remainder is 10. Tested in `__tests__/iin.test.ts` with 6 cases (valid pass-1, valid pass-2, wrong checksum, non-digit input, wrong length, empty).

## Known limitations

- **iOS not tested.** The project scaffolds an `ios/` folder but has not been built on macOS with Xcode. `pod install` will be required if you want to run it.
- **No dark theme.** The spec lists this as optional; the `theme` module centralizes colors so adding one later is straightforward.
- **Device locale detection is crude.** `initI18n` reads `NativeModules.I18nManager.localeIdentifier` / `SettingsManager` once at startup; once the user picks a language in the app it is persisted via Zustand and device changes no longer influence it.
- **ID-document mask.** `idSeriesNumber` uses a permissive regex (`[A-ZА-Я]{2}\d{7}`) rather than a full live mask — Kazakhstan ID formats vary and a strict mask would reject legitimate variants.
- **No offline banner / network detection.** The mimic-server calls (phone submit, SMS verify) always succeed unless the user enters the wrong code.
- **Resend doesn't re-send anything.** Since there's no backend, pressing "Resend" only resets the 60-second timer.
- **`react-native-screens` New Architecture.** RN 0.76 enables the New Architecture by default; if a specific device OEM misbehaves, set `newArchEnabled=false` in `android/gradle.properties` and rebuild.
