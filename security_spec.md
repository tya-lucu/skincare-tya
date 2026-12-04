# Security Specification — TYAA Firestore Rules

## 1. Data Invariants

1. **Owner-Only Isolation (PII & Private Journals)**: Every document in `users`, `products`, `routines`, `routineLogs`, `schedules`, and `skinProgress` belongs strictly to a single authenticated and email-verified user (`request.auth.uid == userId`). No user can read, list, create, update, or delete another user's records.
2. **Identity & Immutable Fields**: `userId` and `createdAt` must equal `request.auth.uid` and `request.time` on creation, and can never be altered during updates.
3. **Referential & Size Integrity**: Document IDs must match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars). Every string field has strict `.size()` bounds (`imageDataUrl` / `photoDataUrl` capped at `250000` bytes). Arrays (`preferences` max 10, `completedStepIds` max 30) are strictly bounded.
4. **Action-Based Updates**: Updates are partitioned into explicit actions with `affectedKeys().hasOnly(...)` and always gated by `isValid[Entity](incoming())`.
5. **Secure List Queries**: Every `allow list` rule enforces `resource.data.userId == request.auth.uid` directly on the rule side without `get()`/`exists()`.

## 2. "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)

1. **Unauthenticated Read**: `get(/products/prod1)` with `auth = null` -> `PERMISSION_DENIED`.
2. **Cross-User Profile Read (PII Leak)**: `get(/users/userB)` signed in as `userA` -> `PERMISSION_DENIED`.
3. **Blanket List Query**: `list(/products)` without `where('userId', '==', uid)` as `userA` -> `PERMISSION_DENIED`.
4. **Identity Spoofing on Create**: `create(/products/prod1, { userId: 'userB', ... })` signed in as `userA` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection**: `create(/products/prod1, { ..., isAdmin: true })` -> `PERMISSION_DENIED` (`hasOnly` blocks unknown fields).
6. **ID Poisoning**: `create(/products/bad$id..1500chars, ...)` -> `PERMISSION_DENIED` (`isValidId` rejects).
7. **Client Timestamp Forgery**: `create(/products/prod1, { ..., createdAt: '2020-01-01' })` -> `PERMISSION_DENIED` (`createdAt == request.time`).
8. **Immutable Owner Tampering**: `update(/products/prod1, { userId: 'userB' })` -> `PERMISSION_DENIED`.
9. **Immutable CreatedAt Tampering**: `update(/products/prod1, { createdAt: request.time })` -> `PERMISSION_DENIED`.
10. **Payload Bloating / Denial of Wallet**: `create(/skinProgress/p1, { ..., photoDataUrl: '<300KB string>' })` -> `PERMISSION_DENIED`.
11. **Unverified Email Spoof**: `create(/products/prod1, ...)` with `auth.token.email_verified = false` -> `PERMISSION_DENIED`.
12. **Out-of-Range Numeric / Invalid Enum**: `create(/skinProgress/p1, { ..., skinScore: 99, conditionLabel: 'Invalid' })` -> `PERMISSION_DENIED`.
