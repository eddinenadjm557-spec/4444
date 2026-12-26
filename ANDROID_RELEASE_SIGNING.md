# SOVARION Android release signing

The debug APK is for device testing only. Google Play release bundles must be signed with a persistent upload key.

## 1. Create and securely retain the upload keystore

On Windows, run this in PowerShell with a JDK installed:

```powershell
keytool -genkeypair -v -keystore sovarion-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias sovarion-upload
```

Choose and store the keystore password, key password, and alias in a password manager. Keep at least two secure offline backups of `sovarion-upload.jks`. Never commit the keystore or paste passwords into issues, chat, or source files.

## 2. Add GitHub Actions secrets

Open repository **Settings → Secrets and variables → Actions → New repository secret** and add:

- `SOVARION_KEYSTORE_BASE64`: Base64 encoding of the complete keystore file. In PowerShell:
  ```powershell
  [Convert]::ToBase64String([IO.File]::ReadAllBytes(".\sovarion-upload.jks")) | Set-Clipboard
  ```
  Paste the clipboard value into the GitHub secret.
- `SOVARION_KEYSTORE_PASSWORD`: the keystore password.
- `SOVARION_KEY_ALIAS`: `sovarion-upload` (or the alias you selected).
- `SOVARION_KEY_PASSWORD`: the key password.

Then open the **Variables** tab and add repository variable:

- `SOVARION_SIGNING_ENABLED` = `true`

Do not add passwords as repository variables; use Secrets only.

## 3. Build and verify the signed AAB

Open **Actions → SOVARION Android build and release → Run workflow** and select branch `release/silver-cover-android-ci`. The workflow always builds a debug APK and runs mobile validation; the signed AAB job runs only after `SOVARION_SIGNING_ENABLED=true`. The workflow decodes the keystore only inside the ephemeral runner, builds `app-release.aab`, verifies its signature with `jarsigner`, and uploads the AAB artifact.

Keep the same upload key for future updates. If the key is lost, updating the Play app may require an upload-key reset through Play Console. The workflow does not publish the app automatically.


## Android compatibility checks

- The Android module uses `compileSdkVersion 36` and `targetSdkVersion 36` (Android 16).
- Native ABI packaging explicitly includes `arm64-v8a` for modern ARM64 phones, `armeabi-v7a` for compatible older ARM devices, and `x86_64` for emulator validation.
- The manifest currently requests only `android.permission.INTERNET`; no broad external-storage permission is declared. App campaign data is stored in app-private WebView storage.
- The workflow publishes the debug APK and source ZIP as GitHub Actions artifacts. AAB is uploaded only after Gradle builds it and `jarsigner` verifies the signature.
