# Hot Laps iOS app

A Capacitor 9 wrapper that ships the web build in the repo root as a native iOS app. Every file (the page, three.js r128, fonts, icons) is bundled inside the app; nothing loads from a URL.

- `npm run sync` (Node 24+): copies the root web build into `www/` and into the Xcode project.
- `npm run open`: opens `ios/App/App.xcodeproj` in Xcode (needs a Mac with Xcode 26).
- Bundle ID `com.michaelsilvestri.hotlaps`, iPhone only, portrait and landscape, status bar hidden.
- The GitHub Actions workflow `iOS build` compiles it for the simulator on every change, unsigned.

Signing, TestFlight and App Store upload need an Apple Developer account.
