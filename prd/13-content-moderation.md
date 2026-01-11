# PRD 13: Content Moderation

## Overview

Content moderation features required for Apple App Store compliance. Apps with user-generated content must provide mechanisms for users to report inappropriate content, block abusive users, and access support.

---

## Prerequisites

- PRD 01 completed (database foundation)
- PRD 03 completed (user profiles)
- PRD 04 completed (game creation)
- PRD 10 completed (people discovery)

---

## Apple App Store Requirements

Per Apple App Store Review Guidelines (Section 1.2):

| Requirement       | Status     | Implementation                |
| ----------------- | ---------- | ----------------------------- |
| Block users       | ✅ Exists  | `ConnectionStatus: "blocked"` |
| Report content    | ❌ Missing | New report system             |
| Content filtering | ❌ Missing | Basic profanity filter        |
| Support contact   | ❌ Missing | In-app support link           |

---

## User Stories

1. **As a user**, I want to report inappropriate games so moderators can review them
2. **As a user**, I want to report offensive user profiles
3. **As a user**, I want to report abusive messages
4. **As a user**, I want to easily find support contact information
5. **As a user**, I want to see confirmation when my report is submitted

---

## Database Schema

### Reports Table

```sql
CREATE TABLE reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  report_type TEXT NOT NULL CHECK (report_type IN ('game', 'profile', 'message')),
  target_id UUID NOT NULL,
  reason TEXT NOT NULL CHECK (reason IN (
    'inappropriate_content',
    'spam',
    'harassment',
    'fake_profile',
    'offensive_language',
    'other'
  )),
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved', 'dismissed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for admin queries
CREATE INDEX idx_reports_status ON reports(status);
CREATE INDEX idx_reports_type ON reports(report_type);

-- RLS Policies
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

-- Users can create reports
CREATE POLICY "Users can create reports"
  ON reports FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = reporter_id);

-- Users can view their own reports
CREATE POLICY "Users can view own reports"
  ON reports FOR SELECT
  TO authenticated
  USING (auth.uid() = reporter_id);
```

---

## Screens

### Report Modal

**Component:** `/components/moderation/ReportModal.tsx`

**Props:**

```typescript
interface ReportModalProps {
  visible: boolean;
  onClose: () => void;
  reportType: "game" | "profile" | "message";
  targetId: string;
  targetName?: string;
}
```

**Layout:**

```
+-----------------------------+
|  Report [Game/User/Message] |
+-----------------------------+
|  Why are you reporting?     |
|                             |
|  ( ) Inappropriate content  |
|  ( ) Spam                   |
|  ( ) Harassment             |
|  ( ) Fake profile           |
|  ( ) Offensive language     |
|  ( ) Other                  |
|                             |
|  Additional details         |
|  +-------------------------+|
|  |                         ||
|  +-------------------------+|
|                             |
|  [Cancel]      [Submit]     |
+-----------------------------+
```

**Behavior:**

- Radio button selection for reason (required)
- Optional text field for additional details (max 500 chars)
- Submit disabled until reason selected
- Shows loading state during submission
- Shows success toast on completion
- Closes modal after successful submission

---

### Report Button Integration

Add report option to existing screens:

#### Game Details Screen

**File:** `/app/hangout/[id].tsx`

Add to header or action menu:

```
[•••] → Report Game
```

#### User Profile Screen

**File:** `/app/profile/[id].tsx`

Add to header or action menu:

```
[•••] → Report User
```

#### Message Thread

**File:** `/app/messages/[id].tsx`

Long-press on message → Report Message

---

### Support Contact

**Location:** Settings Screen (`/app/settings/index.tsx`)

Add new section:

```
+-----------------------------+
|  SUPPORT                    |
|  +-------------------------+|
|  | Contact Support      >  ||
|  | Report a Problem     >  ||
|  +-------------------------+|
+-----------------------------+
```

**Contact Support** opens email composer or support URL
**Report a Problem** opens ReportModal with type='other'

---

## API Functions

### Create Report

**File:** `/lib/queries/api/reports.ts`

```typescript
export interface CreateReportInput {
  report_type: "game" | "profile" | "message";
  target_id: string;
  reason: ReportReason;
  description?: string;
}

export type ReportReason =
  | "inappropriate_content"
  | "spam"
  | "harassment"
  | "fake_profile"
  | "offensive_language"
  | "other";

export async function createReport(input: CreateReportInput): Promise<Report> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("reports")
    .insert({
      reporter_id: user.id,
      ...input,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}
```

---

## React Query Hooks

**File:** `/hooks/queries/useReports.ts`

```typescript
export function useCreateReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createReport,
    onSuccess: () => {
      // Optionally invalidate related queries
    },
  });
}
```

---

## Types

**File:** `/types/index.ts`

Add:

```typescript
export type ReportType = "game" | "profile" | "message";

export type ReportReason =
  | "inappropriate_content"
  | "spam"
  | "harassment"
  | "fake_profile"
  | "offensive_language"
  | "other";

export type ReportStatus = "pending" | "reviewed" | "resolved" | "dismissed";

export interface Report {
  id: string;
  reporter_id: string;
  report_type: ReportType;
  target_id: string;
  reason: ReportReason;
  description: string | null;
  status: ReportStatus;
  created_at: string;
  updated_at: string;
}
```

---

## Constants

**File:** `/lib/constants.ts`

Add:

```typescript
export const REPORT_REASONS = [
  { value: "inappropriate_content", label: "Inappropriate content" },
  { value: "spam", label: "Spam" },
  { value: "harassment", label: "Harassment" },
  { value: "fake_profile", label: "Fake profile" },
  { value: "offensive_language", label: "Offensive language" },
  { value: "other", label: "Other" },
] as const;

export const SUPPORT_EMAIL = "support@kintra.app";
export const SUPPORT_URL = "https://kintra.app/support";
```

---

## Acceptance Criteria

### Report Modal

- [ ] Modal renders with correct title based on report type
- [ ] All 6 reason options displayed
- [ ] Submit button disabled until reason selected
- [ ] Optional description field with 500 char limit
- [ ] Loading state shown during submission
- [ ] Success toast displayed after submission
- [ ] Modal closes after successful submission
- [ ] Error handling for failed submissions

### Game Details Integration

- [ ] Report option accessible from game details screen
- [ ] Opens ReportModal with type='game' and correct targetId

### Profile Integration

- [ ] Report option accessible from user profile screen
- [ ] Opens ReportModal with type='profile' and correct targetId

### Settings Integration

- [ ] Support section visible in settings
- [ ] Contact Support opens email/URL
- [ ] Report a Problem opens general report flow

### Database

- [ ] Reports table created with correct schema
- [ ] RLS policies allow authenticated users to create reports
- [ ] RLS policies allow users to view only their own reports

---

## Files to Create

```
components/moderation/
├── ReportModal.tsx
└── index.ts

lib/queries/api/reports.ts
hooks/queries/useReports.ts
```

## Files to Modify

```
types/index.ts          (add Report types)
lib/constants.ts        (add report constants)
lib/queries/queryKeys.ts (add reports key)
hooks/queries/index.ts  (export useReports)
app/hangout/[id].tsx    (add report button)
app/profile/[id].tsx    (add report button)
app/settings/index.tsx  (add support section)
```

---

## Testing

- [ ] ReportModal unit tests
- [ ] useCreateReport hook tests
- [ ] Integration test: submit report flow
- [ ] Verify RLS policies work correctly
