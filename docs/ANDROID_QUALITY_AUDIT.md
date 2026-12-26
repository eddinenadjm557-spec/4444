# SOVARION Android Quality Audit

Scope: the Capacitor Android branch (`android-capacitor`). The original `main` branch is not modified.

## Audit rule

A successful Gradle build proves packaging only. It does not prove that the game boots correctly in the Android WebView, that interactions work, or that a player's campaign survives process death.

## Quality gates

| Area | Required verification | Current evidence / status |
|---|---|---|
| Android runtime | Launch the installed APK in an Android emulator/device; inspect WebView console and native logcat | Not yet verified |
| Game systems | Exercise political decisions, ministry funding/projects, diplomacy proposals, trade/research, defense controls and turn progression | Source modules exist; end-to-end interaction coverage is not yet wired into CI |
| World map | Load countries, select a country, zoom/pan, reset camera, test touch gestures and failed network requests | D3/TopoJSON and country data are fetched from external CDNs at runtime; offline map availability is not established |
| Persistence | Save, force-stop/relaunch, restore campaign; validate malformed/old save data and storage errors | Main game state uses localStorage; ministry, diplomacy and world-system modules maintain separate localStorage keys; unified campaign restore test is missing |
| Mobile UX | Test narrow phone widths, portrait/landscape, RTL, touch target size, scrolling, keyboard overlap and safe areas | Responsive CSS exists; device-level interaction and accessibility checks are not yet evidenced |
| Performance | Measure startup, map load, frame stability, memory and long-session behavior on a representative Android device | Not measured yet |
| Release package | Build APK, install and launch it; build signed AAB only when release signing secrets are supplied; verify artifact contents | Existing workflow checks APK existence; signed AAB is conditional on repository secrets |

## Confirmed code-level findings

1. The JavaScript syntax-check walker used an incorrectly escaped file-extension regular expression. It could skip JavaScript files instead of checking them. This was corrected on `android-capacitor`.
2. `tests/android-smoke.spec.mjs` is a test contract, but the Android workflow does not currently execute it. It reports missing public engine APIs (unified state snapshot, public persistence hooks and sound-queue API) as unsupported rather than silently passing them.
3. The world map and country database are loaded from remote CDN URLs at runtime. A successful APK build therefore does not establish offline map functionality.
4. The core game, ministry, diplomacy and world-systems modules persist state under separate localStorage keys. A cross-module campaign consistency/restore test is needed before claiming full save reliability.
5. The current mobile CSS has responsive breakpoints, but this is not equivalent to testing the actual Capacitor WebView on phones.

## Exit criteria

Do not mark Android quality complete until the Android WebView launch test, real interaction tests, cross-module save/restore test, map/network fallback test, phone-layout checks and performance measurements have recorded results. Keep APK/AAB build status separate from gameplay QA status.
