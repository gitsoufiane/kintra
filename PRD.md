# KINTRA MVP - Task Checklist

## Success Criteria (MUST pass before marking any task complete)

```
SUCCESS = yarn lint passes AND yarn tsc --noEmit passes AND git commit succeeds
```

If ANY of these fail, fix the errors BEFORE moving to the next task.

## Instructions for Ralph Loop

1. Read this file and progress.txt
2. Pick ONE unchecked task (highest priority first)
3. Implement it completely
4. **VERIFY**: Run `yarn lint && yarn tsc --noEmit`
5. If errors: FIX THEM before proceeding
6. Update progress.txt with: task name, files changed, what you did
7. Git commit with descriptive message
8. If ALL tasks below are checked `[x]`, output `<promise>COMPLETE</promise>`

**CRITICAL: Each commit MUST pass lint and types. Broken code compounds problems.**

---

## Tasks (Priority Order)

### P0: Foundation (Do First)

- [x] **TS-001**: Run `yarn tsc --noEmit` and fix ALL TypeScript errors
  - Acceptance: Zero TypeScript errors

### P1: People Discovery - Data Layer

- [x] **PD-001**: Add lat/lng columns to profiles table
  - Check if exists first, create migration if needed
  - Acceptance: Migration applies without error
- [x] **PD-002**: Create `/lib/queries/api/people.ts`
  - Function: `fetchPeopleNearby(params)` returns `UserWithDistance[]`
  - Acceptance: Function compiles, types correct
- [x] **PD-003**: Add people query keys to `/lib/queries/queryKeys.ts`
  - Pattern: `people.all`, `people.list(filters)`, `people.detail(id)`
  - Acceptance: Keys follow existing pattern
- [x] **PD-004**: Create `/hooks/queries/usePeople.ts`
  - Hook: `usePeopleNearby(options)` using React Query
  - Acceptance: Hook works with proper caching

### P2: People Discovery - UI Components

- [ ] **PD-005**: Create `/components/people/UserCard.tsx`
  - Display: avatar, name, activity emoji, skill level, distance
  - Props: `UserWithDistance`, `onPress`
  - Acceptance: Renders without errors
- [ ] **PD-006**: Create `/components/people/EmptyPeopleState.tsx`
  - Message: "No people found nearby"
  - Acceptance: Component renders
- [ ] **PD-007**: Create `/components/people/index.ts`
  - Export all people components
  - Acceptance: Clean exports

### P3: People Discovery - Screen Integration

- [ ] **PD-008**: Enable People segment in `/app/(tabs)/index.tsx`
  - Remove `disabled: true` from People segment
  - Acceptance: Tab is clickable
- [ ] **PD-009**: Implement People tab content
  - Activity filter (reuse existing)
  - Skill filter chips
  - Distance slider (reuse DistanceFilter)
  - FlatList of UserCards
  - Acceptance: Tab shows filtered users
- [ ] **PD-010**: Create `/app/profile/[id].tsx`
  - View another user's profile (read-only)
  - Show: avatar, name, bio, activities, skill levels
  - Acceptance: Can view any user profile

### P4: Connections System

- [ ] **CN-001**: Create connections table via migration
  - Columns: id, requester_id, receiver_id, status, timestamps
  - RLS: Users see own connections, can create/update own
  - Acceptance: Migration applies, RLS works
- [ ] **CN-002**: Add Connection types to `/types/index.ts`
  - Types: `ConnectionStatus`, `Connection`, `UserWithDistance` (extend)
  - Acceptance: Types compile
- [ ] **CN-003**: Create `/lib/queries/api/connections.ts`
  - Functions: sendRequest, respond, cancel, getConnections
  - Acceptance: Functions compile
- [ ] **CN-004**: Create `/hooks/queries/useConnections.ts`
  - Hooks: useSendConnection, useRespondToConnection, useConnections
  - Acceptance: Hooks work with optimistic updates
- [ ] **CN-005**: Create `/components/people/ConnectButton.tsx`
  - States: Connect, Pending, Connected, Accept/Reject
  - Acceptance: All states render correctly
- [ ] **CN-006**: Integrate connection status into UserCard
  - Show connection button/status on each card
  - Acceptance: Status displays correctly

### P5: Privacy & Polish

- [ ] **PR-001**: Add visibility column to profiles
  - Values: public, connections, private
  - Default: public
  - Acceptance: Migration applies
- [ ] **PR-002**: Add visibility setting to settings screen
  - Location: `/app/settings/index.tsx`
  - Acceptance: Setting saves to database
- [ ] **PR-003**: Filter discovery by visibility
  - Private profiles hidden, connections-only filtered
  - Acceptance: Filtering works
- [ ] **PR-004**: Show approximate distances
  - Display: "< 1 km", "~2 km", "~5 km", "10+ km"
  - Acceptance: Privacy-friendly display
- [ ] **FIN-001**: Final verification
  - `yarn lint` passes
  - `yarn tsc --noEmit` passes
  - All features work end-to-end
  - Acceptance: Zero errors, app runs

---

## Reference

See `/prd/10-people-discovery.md` for detailed specs.
