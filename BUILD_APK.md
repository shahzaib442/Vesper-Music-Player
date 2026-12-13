# Building & Rebuilding an Android APK — Vesper Music Player

This project uses **Expo SDK 58** with native modules (`expo-audio`, `expo-media-library`, `expo-document-picker`, `expo-haptics`). You can build a standalone installable `.apk` either in the cloud with **EAS Build** (no Android Studio required) or **locally with Gradle**.

---

## Rebuilding from a Clean Folder (After Removing `node_modules` & `android`)

If `node_modules/`, `android/`, and `.expo/` have been removed to save disk space, restore everything with:

```bash
# 1. Install JavaScript dependencies
npm install

# 2. (Optional) Verify TypeScript compiles cleanly
npx tsc --noEmit

# 3. Regenerate the native android/ project (also applies app.json icons & permissions)
npx expo prebuild --platform android --clean

# 4. Build the Release APK
cd android
./gradlew assembleRelease
```

Your rebuilt APK will be at:

```text
android/app/build/outputs/apk/release/app-release.apk
```

To install directly on a USB-connected Android phone:

```bash
adb install app/build/outputs/apk/release/app-release.apk
```

---

## Option 1: Cloud Build with EAS (Recommended)

### 1. Install / run EAS CLI
Run EAS using `npx` (no global install needed):

```bash
npx eas-cli@latest login
```

### 2. Initialize EAS configuration
```bash
npx eas-cli@latest build:configure
```

This creates an `eas.json` file in the project root. Make sure your `preview` profile is set to output an **APK** (instead of an `.aab`):

```json
{
  "cli": {
    "version": ">= 12.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      }
    }
  }
}
```

### 3. Build the APK
```bash
npx eas-cli@latest build --platform android --profile preview
```

- When prompted to generate a new Android Keystore, select **Yes**.
- When the build completes, EAS prints a **download link** and **QR code** to download and install the `.apk` directly on your Android phone.

### 4. Rebuilding after changes
- **JS/UI-only changes**: you can either run the build command again or set up `eas update`.
- **Native/plugin changes (`app.json`, new Expo packages)**: you must run a new `eas build`.

---

## Option 2: Local Build with Gradle (No Cloud Queue)

### Prerequisites
- **Node.js 20 or 22**
- **JDK 17** (`java -version`)
- **Android Studio** with Android SDK & `ANDROID_HOME` configured

### 1. Generate the native `android/` project
```bash
npx expo prebuild --platform android
```

### 2. Build the Release APK
```bash
cd android
./gradlew assembleRelease
```

### 3. Locate the generated APK
After the build succeeds, your APK is saved at:

```text
android/app/build/outputs/apk/release/app-release.apk
```

### 4. Install on a connected Android device
With USB debugging enabled:

```bash
adb install android/app/build/outputs/apk/release/app-release.apk
```

*(To install directly without a PC, copy `app-release.apk` to your phone and open it. Allow "Install unknown apps" if prompted.)*

---

## Option 3: Quick Local Debug APK / Direct Device Run

If your phone is plugged in via USB and you want to build + launch right away:

```bash
npx expo run:android --variant release
```

---

## Important App Notes (Vesper)

- **Package name**: `com.anonymous.vespermusicplayer` (configured in `app.json` → `expo.android.package`)
- **Background playback & media notification**: `expo-audio` is configured with `"enableBackgroundPlayback": true` and `android.permission.POST_NOTIFICATIONS` in `app.json`. After installing the APK on Android 13+, grant **Notifications** and **Music and audio** permissions so scanning and the background media player work properly.
- **Versioning**: Before shipping a new APK update, bump `expo.version` in `app.json` (and `android.versionCode` if adding it).

---

## Troubleshooting

- **`Could not determine java version` / Gradle fails**: Make sure JDK 17 is active and `JAVA_HOME` points to it.
- **`SDK location not found`**: Open Android Studio once to finish SDK setup and ensure `ANDROID_HOME` is exported in your shell (`~/.zshrc`), or create `android/local.properties` with:
  ```properties
  sdk.dir=/Users/YOUR_USER/Library/Android/sdk
  ```
- **Stale cache after editing `app.json`**:
  ```bash
  npx expo prebuild --platform android --clean
  ```
- **Type-check before building**:
  ```bash
  npx tsc --noEmit
  ```
