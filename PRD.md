# KINTRA MVP - Complete Task Checklist

## Success Criteria (MUST pass before marking any task complete)

```
SUCCESS = yarn lint passes AND yarn tsc --noEmit passes AND yarn test passes AND git commit succeeds
```

If ANY of these fail, fix the errors BEFORE moving to the next task.

## Instructions for Ralph Loop

1. Read this file and progress.txt
2. Pick ONE unchecked task (highest priority first)
3. Implement it completely
4. **VERIFY**: Run `yarn lint && yarn tsc --noEmit && yarn test`
5. If errors: FIX THEM before proceeding
6. Update progress.txt with: task name, files changed, what you did
7. Git commit with descriptive message
8. If ALL tasks below are checked `[x]`, output `<promise>COMPLETE</promise>`

**CRITICAL: Each commit MUST pass lint, types, and tests. Broken code compounds problems.**

---

## PRD Reference

| PRD | Document                          | Status      |
| --- | --------------------------------- | ----------- |
| 01  | `/prd/01-database-foundation.md`  | Implemented |
| 02  | `/prd/02-authentication.md`       | Implemented |
| 03  | `/prd/03-user-profiles.md`        | Implemented |
| 04  | `/prd/04-game-creation.md`        | Implemented |
| 05  | `/prd/05-game-discovery.md`       | Implemented |
| 06  | `/prd/06-my-hangouts.md`          | Implemented |
| 07  | `/prd/07-game-details.md`         | Implemented |
| 08  | `/prd/08-push-notifications.md`   | Implemented |
| 09  | `/prd/09-settings-account.md`     | Implemented |
| 10  | `/prd/10-people-discovery.md`     | Implemented |
| 11  | `/prd/11-messaging.md`            | Implemented |
| 12  | `/prd/12-testing.md`              | Implemented |
| 13  | `/prd/13-content-moderation.md`   | Not Started |
| 14  | `/prd/14-app-store-deployment.md` | Not Started |

---

## Tasks (Priority Order)

### P0: Test Infrastructure Setup

- [x] **TEST-001**: Install testing dependencies
  - Run: `yarn add -D @testing-library/react-native @testing-library/jest-native jest-expo`
  - Acceptance: Dependencies installed without errors

- [x] **TEST-002**: Create Jest configuration
  - Create: `jest.config.js` with Expo preset
  - Configure: moduleNameMapper for `@/` alias
  - Configure: transformIgnorePatterns for React Native
  - Acceptance: `yarn test` command works (even with no tests)

- [x] **TEST-003**: Create global test setup
  - Create: `__tests__/setup.ts`
  - Setup: afterEach cleanup, console mocking
  - Mock: expo-router, expo-location
  - Acceptance: Setup file loads without errors

- [x] **TEST-004**: Update package.json scripts
  - Add: `"test": "jest"`
  - Add: `"test:watch": "jest --watch"`
  - Add: `"test:coverage": "jest --coverage"`
  - Acceptance: All scripts work

---

### P1: Test Mocks

- [x] **TEST-005**: Create Supabase mock
  - Create: `__tests__/mocks/supabase.ts`
  - Mock: auth methods (getUser, signIn, signUp, signOut)
  - Mock: from() query builder with chainable methods
  - Mock: storage methods
  - Acceptance: Mock compiles and can be imported

- [x] **TEST-006**: Create test data factories
  - Create: `__tests__/mocks/data.ts`
  - Factory: `createMockProfile(overrides?)`
  - Factory: `createMockGame(overrides?)`
  - Factory: `createMockConnection(overrides?)`
  - Factory: `createMockConversation(overrides?)`
  - Factory: `createMockMessage(overrides?)`
  - Export: `mockProfiles`, `mockGames`, `mockConnections`, `mockConversations`, `mockMessages`
  - Acceptance: Factories create valid typed data

- [x] **TEST-007**: Create test utilities
  - Create: `__tests__/mocks/testUtils.tsx`
  - Utility: `createTestQueryClient()` with retry disabled
  - Utility: `createWrapper()` for QueryClientProvider
  - Utility: `renderWithProviders()` for rendering with providers
  - Utility: `waitForLoadingToFinish()`
  - Acceptance: Utilities work for rendering components

---

### P2: Utility Function Tests

- [x] **TEST-008**: Create location utility tests
  - Create: `__tests__/utils/location.test.ts`
  - Test: `getDistanceKm()` - correct distance calculation
  - Test: `getDistanceKm()` - same location returns 0
  - Test: `formatDistance()` - formats correctly
  - Test: `formatApproximateDistance()` - privacy-friendly ranges
  - Acceptance: All tests pass

- [x] **TEST-009**: Create date utility tests
  - Create: `__tests__/utils/date.test.ts`
  - Test: `formatGameDate()` - formats date correctly
  - Test: `formatRelativeTime()` - relative time display
  - Test: `isGamePast()` - past/future detection
  - Acceptance: All tests pass

- [x] **TEST-010**: Create validation schema tests
  - Create: `__tests__/utils/validation.test.ts`
  - Test: `gameSchema` - valid game data
  - Test: `gameSchema` - rejects invalid data
  - Test: `messageSchema` - valid message
  - Test: `messageSchema` - rejects empty/long messages
  - Acceptance: All tests pass

---

### P3: UI Component Tests

- [x] **TEST-011**: Create Button component tests
  - Create: `__tests__/components/ui/Button.test.tsx`
  - Test: Renders correctly
  - Test: Calls onPress when pressed
  - Test: Does not call onPress when disabled
  - Test: Shows loading indicator when loading
  - Acceptance: All tests pass

- [x] **TEST-012**: Create GameCard component tests
  - Create: `__tests__/components/game/GameCard.test.tsx`
  - Test: Renders game title
  - Test: Renders activity emoji
  - Test: Renders distance
  - Test: Calls onPress when pressed
  - Test: Shows skill level badge
  - Acceptance: All tests pass

- [x] **TEST-013**: Create UserCard component tests
  - Create: `__tests__/components/people/UserCard.test.tsx`
  - Test: Renders user name
  - Test: Renders approximate distance
  - Test: Calls onPress when pressed
  - Acceptance: All tests pass

- [x] **TEST-014**: Create MessageBubble component tests
  - Create: `__tests__/components/messages/MessageBubble.test.tsx`
  - Test: Renders message content
  - Test: Applies correct style for own message
  - Test: Applies correct style for other message
  - Test: Shows avatar when showAvatar is true
  - Acceptance: All tests pass

- [x] **TEST-015**: Create MessageInput component tests
  - Create: `__tests__/components/messages/MessageInput.test.tsx`
  - Test: Renders input field
  - Test: Calls onSend with message content
  - Test: Does not call onSend for empty message
  - Test: Clears input after sending
  - Test: Disables input when disabled prop is true
  - Acceptance: All tests pass

- [x] **TEST-016**: Create ConversationItem component tests
  - Create: `__tests__/components/messages/ConversationItem.test.tsx`
  - Test: Renders conversation name
  - Test: Renders last message preview
  - Test: Shows unread indicator when unread
  - Test: Calls onPress when pressed
  - Acceptance: All tests pass

---

### P4: React Query Hook Tests

- [x] **TEST-017**: Create useGames hook tests
  - Create: `__tests__/hooks/useGames.test.ts`
  - Test: `useGames` - fetches games successfully
  - Test: `useGames` - filters by activity type
  - Test: `useCreateGame` - creates game successfully
  - Acceptance: All tests pass

- [x] **TEST-018**: Create useConnections hook tests
  - Create: `__tests__/hooks/useConnections.test.ts`
  - Test: `useConnections` - fetches connections
  - Test: `useConnectionStatus` - returns status for user
  - Test: `useSendConnection` - sends request
  - Test: `useRespondToConnection` - accepts/rejects
  - Acceptance: All tests pass

- [x] **TEST-019**: Create useMessages hook tests
  - Create: `__tests__/hooks/useMessages.test.ts`
  - Test: `useConversations` - fetches conversations
  - Test: `useMessages` - fetches messages
  - Test: `useSendMessage` - sends message
  - Test: `useSendMessage` - rejects empty message
  - Acceptance: All tests pass

- [x] **TEST-020**: Create useProfile hook tests
  - Create: `__tests__/hooks/useProfile.test.ts`
  - Test: `useCurrentProfile` - fetches current user profile
  - Test: `useUpdateProfile` - updates profile
  - Acceptance: All tests pass

---

### P5: Screen Integration Tests

- [x] **TEST-021**: Create Sign In screen tests
  - Create: `__tests__/screens/auth/SignIn.test.tsx`
  - Test: Renders sign in form
  - Test: Shows validation errors for empty fields
  - Test: Shows error for invalid email
  - Test: Submits form with valid data
  - Acceptance: All tests pass

- [x] **TEST-022**: Create Discover screen tests
  - Create: `__tests__/screens/discover/Discover.test.tsx`
  - Test: Renders segment control
  - Test: Shows games by default
  - Test: Switches to people tab
  - Test: Filters games by activity
  - Acceptance: All tests pass

- [x] **TEST-023**: Create Messages screen tests
  - Create: `__tests__/screens/messages/Messages.test.tsx`
  - Test: Renders conversation list
  - Test: Shows empty state when no conversations
  - Test: Navigates to conversation on press
  - Acceptance: All tests pass

- [x] **TEST-024**: Create Conversation thread tests
  - Create: `__tests__/screens/messages/Conversation.test.tsx`
  - Test: Renders message thread
  - Test: Renders message input
  - Test: Sends message on submit
  - Acceptance: All tests pass

---

### P6: Test Coverage & Verification

- [x] **TEST-025**: Run full test suite and fix failures
  - Run: `yarn test`
  - Fix: Any failing tests
  - Acceptance: All tests pass

- [x] **TEST-026**: Generate coverage report
  - Run: `yarn test:coverage`
  - Verify: Utils coverage >= 90%
  - Verify: Hooks coverage >= 80%
  - Verify: Components coverage >= 70%
  - Acceptance: Coverage targets met

- [x] **TEST-027**: Final verification
  - Run: `yarn lint && yarn tsc --noEmit && yarn test`
  - All checks pass
  - Acceptance: Zero errors, all tests green

---

## Task Count Summary

| Phase     | Tasks  | Description             |
| --------- | ------ | ----------------------- |
| P0        | 4      | Test infrastructure     |
| P1        | 3      | Test mocks              |
| P2        | 3      | Utility tests           |
| P3        | 6      | Component tests         |
| P4        | 4      | Hook tests              |
| P5        | 4      | Screen tests            |
| P6        | 3      | Coverage & verification |
| **Total** | **27** |                         |

**Estimated Ralph loops: 25-30**

---

## Quick Reference

### Test Commands

```bash
# Run all tests
yarn test

# Run in watch mode
yarn test:watch

# Run with coverage
yarn test:coverage

# Run specific test file
yarn test __tests__/utils/location.test.ts

# Run tests matching pattern
yarn test --testNamePattern="MessageBubble"
```

### Files to Create

```
jest.config.js
__tests__/
├── setup.ts
├── mocks/
│   ├── supabase.ts
│   ├── data.ts
│   └── testUtils.tsx
├── utils/
│   ├── location.test.ts
│   ├── date.test.ts
│   └── validation.test.ts
├── components/
│   ├── ui/
│   │   └── Button.test.tsx
│   ├── game/
│   │   └── GameCard.test.tsx
│   ├── people/
│   │   └── UserCard.test.tsx
│   └── messages/
│       ├── MessageBubble.test.tsx
│       ├── MessageInput.test.tsx
│       └── ConversationItem.test.tsx
├── hooks/
│   ├── useGames.test.ts
│   ├── useConnections.test.ts
│   ├── useMessages.test.ts
│   └── useProfile.test.ts
└── screens/
    ├── auth/
    │   └── SignIn.test.tsx
    ├── discover/
    │   └── Discover.test.tsx
    └── messages/
        ├── Messages.test.tsx
        └── Conversation.test.tsx
```

### Files to Modify

```
package.json (add test scripts)
```

---

## Testing Coverage Targets

| Category          | Target | Reason                       |
| ----------------- | ------ | ---------------------------- |
| Utility Functions | 90%+   | Pure functions, easy to test |
| React Query Hooks | 80%+   | Critical data layer          |
| UI Components     | 70%+   | User-facing elements         |
| Screens           | 60%+   | Integration complexity       |

---

## PRD 13: Content Moderation (Apple App Store Requirement)

### P7: Content Moderation Setup

- [ ] **MOD-001**: Create reports database table
  - Create: Migration for `reports` table with RLS policies
  - Schema: reporter_id, report_type, target_id, reason, description, status
  - RLS: Users can create reports, view own reports
  - Acceptance: Migration applied, table accessible

- [ ] **MOD-002**: Create Report types and constants
  - Update: `types/index.ts` with Report types
  - Update: `lib/constants.ts` with report reasons
  - Acceptance: Types compile, constants exported

- [ ] **MOD-003**: Create reports API functions
  - Create: `lib/queries/api/reports.ts`
  - Function: `createReport(input: CreateReportInput)`
  - Update: `lib/queries/queryKeys.ts` with reports key
  - Acceptance: API function works with Supabase

- [ ] **MOD-004**: Create useReports hook
  - Create: `hooks/queries/useReports.ts`
  - Hook: `useCreateReport()` mutation
  - Export: From `hooks/queries/index.ts`
  - Acceptance: Hook can be used in components

- [ ] **MOD-005**: Create ReportModal component
  - Create: `components/moderation/ReportModal.tsx`
  - Props: visible, onClose, reportType, targetId, targetName
  - UI: Radio buttons for reasons, optional description
  - Acceptance: Modal renders, submits report

- [ ] **MOD-006**: Add report button to Game Details
  - Update: `app/hangout/[id].tsx`
  - Add: Menu option to report game
  - Integration: Opens ReportModal with type='game'
  - Acceptance: Can report games from details screen

- [ ] **MOD-007**: Add report button to User Profile
  - Update: `app/profile/[id].tsx`
  - Add: Menu option to report user
  - Integration: Opens ReportModal with type='profile'
  - Acceptance: Can report users from profile screen

- [ ] **MOD-008**: Add Support section to Settings
  - Update: `app/settings/index.tsx`
  - Add: Support section with Contact Support link
  - Add: Report a Problem option
  - Acceptance: Support contact accessible from settings

---

## PRD 14: App Store Deployment

### P8: EAS Build Configuration

- [ ] **DEPLOY-001**: Create eas.json
  - Create: `eas.json` at project root
  - Config: development, preview, production profiles
  - Config: submit profile with appleTeamId
  - Acceptance: `eas build:configure` runs without errors

- [ ] **DEPLOY-002**: Update app.json iOS configuration
  - Update: `app.json` with iOS config
  - Add: `ios.bundleIdentifier: "com.kintra.app"`
  - Add: `ios.buildNumber: "1"`
  - Add: `ITSAppUsesNonExemptEncryption: false`
  - Acceptance: Valid iOS configuration

- [ ] **DEPLOY-003**: Update bundle identifier in Xcode
  - Update: `ios/KINTRA.xcodeproj/project.pbxproj`
  - Change: `org.name.KINTRA` → `com.kintra.app`
  - Run: `pod install` after changes
  - Acceptance: App builds with new bundle ID

### P9: App Assets (Blocked on Icon)

- [ ] **DEPLOY-004**: Create 1024x1024 app icon
  - Replace: `assets/icon.png` with 1024x1024 PNG
  - Requirements: No transparency, square, PNG format
  - Acceptance: Icon meets App Store requirements

- [ ] **DEPLOY-005**: Verify splash screen
  - Check: Splash screen displays correctly
  - Check: Colors match app theme
  - Acceptance: Splash screen works on device

### P10: App Store Connect Setup

- [ ] **DEPLOY-006**: Create app in App Store Connect
  - Create: New app with bundle ID `com.kintra.app`
  - Set: Name, primary language, SKU
  - Note: Apple ID (10-digit) for eas.json
  - Acceptance: App created, Apple ID obtained

- [ ] **DEPLOY-007**: Update eas.json with App Store Connect ID
  - Update: `eas.json` ascAppId with real Apple ID
  - Acceptance: Submit configuration complete

### P11: Metadata & Screenshots

- [ ] **DEPLOY-008**: Prepare App Store metadata
  - Prepare: App name, subtitle, description
  - Prepare: Keywords, category
  - Required: Support URL, Privacy Policy URL
  - Acceptance: All metadata ready

- [ ] **DEPLOY-009**: Capture App Store screenshots
  - Capture: 3+ screenshots per device size
  - Devices: 6.9", 6.7", 6.5", 5.5" iPhones
  - Content: Discover, Game Details, Create, People, Messages
  - Acceptance: Screenshots for all required sizes

### P12: Build & Submit

- [ ] **DEPLOY-010**: Run production build
  - Run: `eas build --platform ios --profile production`
  - Verify: Build completes without errors
  - Acceptance: .ipa generated successfully

- [ ] **DEPLOY-011**: Submit to TestFlight
  - Run: `eas submit --platform ios --profile production`
  - Test: App on TestFlight
  - Acceptance: Build available in TestFlight

- [ ] **DEPLOY-012**: Submit for App Store review
  - Upload: Screenshots and metadata
  - Select: TestFlight build
  - Submit: For App Store review
  - Acceptance: App approved

---

## Updated Task Count Summary

| Phase     | Tasks  | Description                   |
| --------- | ------ | ----------------------------- |
| P0        | 4      | Test infrastructure           |
| P1        | 3      | Test mocks                    |
| P2        | 3      | Utility tests                 |
| P3        | 6      | Component tests               |
| P4        | 4      | Hook tests                    |
| P5        | 4      | Screen tests                  |
| P6        | 3      | Coverage & verification       |
| P7        | 8      | Content moderation (NEW)      |
| P8        | 3      | EAS Build configuration (NEW) |
| P9        | 2      | App assets (NEW)              |
| P10       | 2      | App Store Connect setup (NEW) |
| P11       | 2      | Metadata & screenshots (NEW)  |
| P12       | 3      | Build & submit (NEW)          |
| **Total** | **47** |                               |
