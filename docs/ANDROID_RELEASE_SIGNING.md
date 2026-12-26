# Android release signing (Google Play)

The debug APK is suitable for installation testing only. A Google Play release must be built as a signed Android App Bundle (AAB) using an upload key controlled and backed up by the publisher.

## 1. Create or select your upload key

If this app has never been published, create a dedicated upload key on your own computer and store a secure backup. Do not send the keystore or its passwords in chat, issues, or source control.

Example (run locally; choose your own strong passwords and alias):

```bash
keytool -genkeypair -v -keystore sovarion-upload.jks -keyalg RSA -keysize 4096 -validity 10000 -alias sovarion-upload
```

If SOVARION is already registered in Play Console, use the upload key configured for that app; do not silently replace an existing key.

## 2. Add GitHub Actions repository secrets

In the repository, open **Settings → Secrets and variables → Actions**. First add the repository variable `SOVARION_SIGNING_ENABLED` with value `true` under **Variables**. Then add these four values under **Secrets → New repository secret**:

- `SOVARION_KEYSTORE_BASE64`: Base64 encoding of the complete `.jks` file.
- `SOVARION_KEYSTORE_PASSWORD`: keystore password.
- `SOVARION_KEY_ALIAS`: key alias (for example, `sovarion-upload`).
- `SOVARION_KEY_PASSWORD`: key password.

PowerShell example for the Base64 value:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes(".\sovarion-upload.jks"))
```

Copy only the resulting Base64 text into the GitHub secret. Keep the original keystore and passwords in a secure offline backup.

## 3. Build the signed AAB

After the variable and all four secrets are configured, push a commit to `release/silver-cover-android-ci` to trigger the signed build, or use **Actions → SOVARION signed Google Play AAB → Run workflow** once the workflow is available from the repository's default branch. The workflow decodes the keystore only on the temporary GitHub runner, runs the Android release build, verifies the AAB signature with `jarsigner`, and uploads `app-release.aab` as a workflow artifact. Without the opt-in variable, the signed-build job is skipped.

The Gradle release signing configuration reads credentials from environment variables and does not commit the keystore or passwords to the repository.

## 4. Important release checks

Before publishing, verify the Play Console package name is `com.sovarion.game`, review versionCode/versionName, test the signed AAB through Play Console internal testing, and complete the store listing, privacy/data safety, content rating, and target API checks. A successful AAB build does not by itself mean Play Console has approved the app.
