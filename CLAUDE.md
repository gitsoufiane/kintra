# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

KINTRA is a cross-platform mobile application built with Expo (54.0.30) and React Native (0.81.5). The app targets both iOS and Android platforms using the Hermes JavaScript engine.

## Development Commands

```bash
# Start Expo development server
yarn start

# Run on specific platforms
yarn android    # Build and run on Android emulator/device
yarn ios        # Build and run on iOS simulator/device
yarn web        # Run web version

# Install dependencies
yarn install

# iOS-specific (after yarn install)
cd ios && pod install && cd ..

# Android build (if needed directly)
cd android && ./gradlew assembleDebug && cd ..
```

## Architecture

**Entry Flow:**
- `index.js` → registers root component via Expo's `registerRootComponent`
- `App.js` → renders `AppNavigator` with `StatusBar`

**Navigation (React Navigation 7):**
- `navigation/AppNavigator.js` → main navigator with `NavigationContainer`
- Uses Bottom Tabs (`@react-navigation/bottom-tabs`) with Native Stack (`@react-navigation/native-stack`) nested inside each tab
- Screens live in `screens/` folder

**Native Layer:**
- iOS: `ios/KINTRA/AppDelegate.swift` uses ExpoAppDelegate with ReactNativeDelegate
- Android: Managed via Expo Gradle plugins with React Native runtime

**Build Configuration:**
- Metro bundler configured via `metro.config.js` (uses Expo defaults)
- Expo config in `app.json` (slug: kintra, bundle ID: com.kintra)
- Android: Gradle-based build in `android/` (min SDK configurable via gradle.properties)
- iOS: Xcode project with CocoaPods in `ios/` (deployment target: iOS 15.1)

## Adding New Screens

1. Create screen component in `screens/` (e.g., `screens/ProfileScreen.js`)
2. Add to appropriate Stack navigator in `navigation/AppNavigator.js`
3. For new tabs, add a new `Tab.Screen` with its own Stack navigator

## Key Configuration Files

- `app.json` - Expo app configuration
- `android/gradle.properties` - Android build properties and architectures
- `ios/Podfile` - iOS CocoaPods dependencies
- `ios/Podfile.properties.json` - iOS build options (Hermes, network inspector)
