# KINTRA MVP - Task Checklist

## Instructions for Ralph Loop

Read this file and progress.txt at the start of each iteration. Pick the highest priority unchecked task, implement it, then:

1. Run `yarn lint` - fix any errors
2. Run `yarn tsc --noEmit` - fix any TypeScript errors
3. Append your progress to progress.txt
4. Make a git commit for the feature
5. If all tasks are complete, output `<promise>COMPLETE</promise>`

**ONLY WORK ON ONE TASK PER ITERATION.**

---

## Remaining Tasks

### Fix TypeScript Errors (High Priority)
- [ ] Run `yarn tsc --noEmit` and fix any TypeScript errors across the codebase

### People Discovery - Phase 1: Basic Discovery

- [ ] Add lat/lng columns to profiles table (check if already exists, if not create migration)
- [ ] Create `/lib/queries/api/people.ts` with `fetchPeopleNearby` function
- [ ] Add people query keys to `/lib/queries/queryKeys.ts`
- [ ] Create `/hooks/queries/usePeople.ts` with `usePeopleNearby` hook
- [ ] Create `/components/people/UserCard.tsx` - displays user avatar, name, activity, skill, distance
- [ ] Create `/components/people/EmptyPeopleState.tsx` - shown when no users found
- [ ] Create `/components/people/index.ts` - component exports
- [ ] Enable "People" segment in `/app/(tabs)/index.tsx` (remove disabled: true)
- [ ] Implement People tab content with activity filter, skill filter, and distance slider
- [ ] Create `/app/profile/[id].tsx` to view another user's profile

### People Discovery - Phase 2: Connections

- [ ] Create connections table via Supabase migration with RLS policies
- [ ] Add Connection and ConnectionStatus types to `/types/index.ts`
- [ ] Create `/lib/queries/api/connections.ts` with CRUD functions
- [ ] Create `/hooks/queries/useConnections.ts` with mutation hooks
- [ ] Create `/components/people/ConnectButton.tsx` with states: Connect, Pending, Connected, Accept
- [ ] Add connection status display to UserCard component
- [ ] Implement send connection request flow
- [ ] Implement accept/reject connection flow

### People Discovery - Phase 3: Privacy & Polish

- [ ] Add visibility column to profiles table (public, connections, private)
- [ ] Add profile visibility setting to `/app/settings/index.tsx`
- [ ] Filter discovery results based on visibility setting
- [ ] Show approximate distances for privacy (< 1 km, ~2 km, ~5 km, 10+ km)
- [ ] Add empty states and loading states to People tab
- [ ] Final TypeScript check: `yarn tsc --noEmit` passes with no errors

---

## Reference

See `/prd/10-people-discovery.md` for detailed specifications including:
- Database schema for connections table
- RLS policies
- Component props and interfaces
- API function signatures
- UI layouts and flows
