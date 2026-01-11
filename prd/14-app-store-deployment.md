# PRD 14: App Store Deployment

## Overview

Configuration and setup required to deploy KINTRA to the Apple App Store via Expo Application Services (EAS). Includes build configuration, bundle identifier setup, app icon requirements, and App Store Connect integration.

---

## Prerequisites

- PRD 01-12 completed (core app functionality)
- PRD 13 completed (content moderation for App Store compliance)
- Apple Developer Account (Team ID: 66U22C76TJ)
- EAS CLI installed (`npm install -g eas-cli`)

---

## Current State Analysis

| Item                | Current           | Required         | Status |
| ------------------- | ----------------- | ---------------- | ------ |
| eas.json            | Missing           | Required         | ❌     |
| Bundle ID           | `org.name.KINTRA` | `com.kintra.app` | ❌     |
| App Icon            | 341x341 JPEG      | 1024x1024 PNG    | ❌     |
| app.json iOS config | Minimal           | Full config      | ❌     |
| Privacy Manifest    | Configured        | Configured       | ✅     |
| Info.plist          | Basic             | Basic            | ✅     |
| Development Team    | 66U22C76TJ        | 66U22C76TJ       | ✅     |

---

## Tasks

### Phase 1: EAS Configuration

#### DEPLOY-001: Create eas.json

**File:** `eas.json` (project root)

```json
{
  "cli": {
    "version": ">= 16.18.0",
    "appVersionSource": "remote"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "ios": {
        "simulator": true
      }
    },
    "preview": {
      "distribution": "internal",
      "ios": {
        "buildConfiguration": "Release"
      }
    },
    "production": {
      "autoIncrement": true,
      "ios": {
        "buildConfiguration": "Release"
      }
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleTeamId": "66U22C76TJ",
        "ascAppId": "PLACEHOLDER_APP_STORE_CONNECT_ID"
      }
    }
  }
}
```

**Acceptance:**

- [ ] File created at project root
- [ ] `eas build:configure` runs without errors
- [ ] Three build profiles defined (development, preview, production)

---

#### DEPLOY-002: Update app.json iOS Configuration

**File:** `app.json`

Add/update iOS section:

```json
{
  "expo": {
    "name": "KINTRA",
    "slug": "KINTRA",
    "version": "1.0.0",
    "ios": {
      "bundleIdentifier": "com.kintra.app",
      "buildNumber": "1",
      "supportsTablet": false,
      "infoPlist": {
        "ITSAppUsesNonExemptEncryption": false,
        "NSLocationWhenInUseUsageDescription": "KINTRA needs your location to show nearby games and players.",
        "NSPhotoLibraryUsageDescription": "KINTRA needs access to your photos to set your profile picture."
      },
      "config": {
        "usesNonExemptEncryption": false
      }
    },
    "plugins": [
      "expo-router",
      "expo-secure-store",
      [
        "expo-splash-screen",
        {
          "ios": {
            "backgroundColor": "#ffffff",
            "image": "./assets/splash-icon.png",
            "resizeMode": "contain"
          }
        }
      ]
    ]
  }
}
```

**Acceptance:**

- [ ] bundleIdentifier set to `com.kintra.app`
- [ ] buildNumber specified
- [ ] ITSAppUsesNonExemptEncryption set to false
- [ ] All permission descriptions included

---

#### DEPLOY-003: Update Bundle Identifier in Xcode Project

**File:** `ios/KINTRA.xcodeproj/project.pbxproj`

Update all occurrences of `PRODUCT_BUNDLE_IDENTIFIER`:

- From: `org.name.KINTRA`
- To: `com.kintra.app`

**Alternative:** Run `npx expo prebuild --clean` after updating app.json to regenerate iOS project.

**Acceptance:**

- [ ] Bundle ID updated to `com.kintra.app`
- [ ] `pod install` runs successfully
- [ ] App builds in Xcode without errors

---

### Phase 2: App Assets

#### DEPLOY-004: Create App Icon (1024x1024)

**Requirements:**

- Size: 1024x1024 pixels exactly
- Format: PNG
- No transparency (iOS requirement)
- No rounded corners (iOS adds automatically)
- Square aspect ratio

**File locations:**

- Source: `assets/icon.png`
- iOS asset catalog: `ios/KINTRA/Images.xcassets/AppIcon.appiconset/`

**Acceptance:**

- [ ] Icon file is 1024x1024 PNG
- [ ] No transparency in image
- [ ] EAS Build generates all required icon sizes
- [ ] Icon displays correctly on device

---

#### DEPLOY-005: Verify Splash Screen

**Current:** Splash screen configured via SplashScreen.storyboard

**Verify:**

- [ ] Splash screen displays correctly
- [ ] Background color matches app theme
- [ ] Logo/image centered properly

---

### Phase 3: App Store Connect Setup

#### DEPLOY-006: Create App in App Store Connect

**Steps:**

1. Log in to [App Store Connect](https://appstoreconnect.apple.com)
2. Go to My Apps → + → New App
3. Fill required fields:
   - Platform: iOS
   - Name: KINTRA
   - Primary Language: English (US)
   - Bundle ID: `com.kintra.app`
   - SKU: `kintra-ios-001`
4. Save and note the Apple ID (10-digit number)

**Acceptance:**

- [ ] App created in App Store Connect
- [ ] Apple ID obtained for eas.json

---

#### DEPLOY-007: Update eas.json with App Store Connect ID

**File:** `eas.json`

Replace `PLACEHOLDER_APP_STORE_CONNECT_ID` with actual Apple ID:

```json
{
  "submit": {
    "production": {
      "ios": {
        "appleTeamId": "66U22C76TJ",
        "ascAppId": "1234567890"
      }
    }
  }
}
```

**Acceptance:**

- [ ] ascAppId updated with real value
- [ ] `eas submit --platform ios --profile production` configures correctly

---

### Phase 4: App Store Metadata

#### DEPLOY-008: Prepare App Store Metadata

**Required fields:**

| Field              | Content                                                                        | Max Length |
| ------------------ | ------------------------------------------------------------------------------ | ---------- |
| App Name           | KINTRA                                                                         | 30 chars   |
| Subtitle           | Find players for local activities                                              | 30 chars   |
| Description        | Full app description                                                           | 4000 chars |
| Keywords           | sports, games, social, bowling, tennis, pickleball, local, players, activities | 100 chars  |
| Support URL        | https://kintra.app/support                                                     | -          |
| Privacy Policy URL | https://kintra.app/privacy                                                     | -          |
| Category           | Social Networking                                                              | -          |

**Acceptance:**

- [ ] All required metadata prepared
- [ ] Support URL accessible
- [ ] Privacy Policy URL accessible

---

#### DEPLOY-009: Prepare Screenshots

**Required device sizes:**

| Device                   | Dimensions  | Minimum       |
| ------------------------ | ----------- | ------------- |
| iPhone 6.9" (15 Pro Max) | 1320 x 2868 | 3 screenshots |
| iPhone 6.7" (14 Pro Max) | 1290 x 2796 | 3 screenshots |
| iPhone 6.5" (11 Pro Max) | 1284 x 2778 | 3 screenshots |
| iPhone 5.5" (8 Plus)     | 1242 x 2208 | 3 screenshots |

**Recommended screenshots:**

1. Discover screen (games list)
2. Game details
3. Create game flow
4. People discovery
5. Messages/chat

**Acceptance:**

- [ ] At least 3 screenshots per required device size
- [ ] Screenshots show real app content (not mockups)
- [ ] No placeholder or debug content visible

---

### Phase 5: Build & Submit

#### DEPLOY-010: Run Production Build

```bash
# Login to EAS
eas login

# Build for App Store
eas build --platform ios --profile production
```

**Acceptance:**

- [ ] Build completes successfully
- [ ] No build warnings for App Store submission
- [ ] Build artifact (.ipa) generated

---

#### DEPLOY-011: Submit to TestFlight

```bash
eas submit --platform ios --profile production
```

**Acceptance:**

- [ ] Build submitted to App Store Connect
- [ ] Build appears in TestFlight
- [ ] TestFlight testing completes successfully

---

#### DEPLOY-012: Submit for App Store Review

1. In App Store Connect, go to app → App Store tab
2. Fill all required metadata
3. Upload screenshots
4. Select build from TestFlight
5. Answer export compliance questions
6. Submit for review

**Acceptance:**

- [ ] App submitted for review
- [ ] No rejection or issues flagged
- [ ] App approved and ready for sale

---

## Package.json Scripts

Add to `package.json`:

```json
{
  "scripts": {
    "build:dev": "eas build --platform ios --profile development",
    "build:preview": "eas build --platform ios --profile preview",
    "build:prod": "eas build --platform ios --profile production",
    "submit:ios": "eas submit --platform ios --profile production"
  }
}
```

---

## Pre-Submission Checklist

### Technical

- [ ] `yarn lint` passes
- [ ] `yarn tsc --noEmit` passes
- [ ] `yarn test` passes
- [ ] App tested on physical device
- [ ] All deep links work (`kintra://`)
- [ ] No debug/placeholder content

### App Store Guidelines

- [ ] Content moderation implemented (PRD 13)
- [ ] Privacy policy accessible
- [ ] Support contact accessible
- [ ] No private API usage
- [ ] Age rating questionnaire completed

### Assets

- [ ] App icon 1024x1024 PNG
- [ ] Screenshots for all required sizes
- [ ] App preview video (optional)

---

## Files to Create

```
eas.json
```

## Files to Modify

```
app.json                              (iOS configuration)
ios/KINTRA.xcodeproj/project.pbxproj  (bundle identifier)
package.json                          (add EAS scripts)
assets/icon.png                       (replace with 1024x1024)
```

---

## Dependencies

No new dependencies required. EAS CLI installed globally:

```bash
npm install -g eas-cli
```

---

## Timeline Dependencies

```
DEPLOY-001 ──┬── DEPLOY-002 ──── DEPLOY-003
             │
             └── DEPLOY-004 ──── DEPLOY-005

DEPLOY-006 ──── DEPLOY-007

DEPLOY-008 ──┬── DEPLOY-009
             │
             └── DEPLOY-010 ──── DEPLOY-011 ──── DEPLOY-012
```

Note: DEPLOY-004 (App Icon) blocks DEPLOY-010 (Production Build)
