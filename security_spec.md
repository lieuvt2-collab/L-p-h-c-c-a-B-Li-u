# Security Specification — Quần đảo Hạt Mầm GDCD

## 1. Data Invariants
- Private progress at `/users/{userId}` and subcollections (`diary`, `companions`, `notes`) can only be read or written by the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`).
- `preferredPortal` on `/users/{userId}` is strictly a UI tab preference (`student` | `teacher`) and NEVER grants cross-user or teacher privileges in Firestore rules.
- `/leaderboard/{userId}` contains zero PII and can only be written by `request.auth.uid == userId`.
- `/classes/{classId}` records are owned by `teacherUid == request.auth.uid`. Teachers can only `list` classes where `resource.data.teacherUid == request.auth.uid` (or bootstrapped verified admin).
- `/classCodes/{classCode}` maps an uppercase join code to `{ classId, className, grade, teacherUid, teacherName }` (zero student PII), disallows `list` scraping, and requires `getAfter(/databases/$(database)/documents/classes/$(incoming().classId)).data.teacherUid == request.auth.uid` on creation.
- `/classes/{classId}/students/{studentId}` (uploaded student roster containing names/emails/notes) is strictly accessible only to the owning teacher (`resource.data.teacherUid == request.auth.uid` on `list`, `isClassTeacher(classId)` on `get`/`create`/`update`/`delete`) or bootstrapped verified admin. Students cannot read or list roster PII.
- `/classes/{classId}/members/{memberUid}` stores non-PII student progress linked to `classId`. On `create`, rules enforce `incoming().teacherUid == get(/databases/$(database)/documents/classes/$(classId)).data.teacherUid` and `incoming().uid == request.auth.uid`.
- Every document ID is validated via `isValidId(id)` (`^[a-zA-Z0-9_\\-]+$`, length `<= 128`); every string enforces `.size()` limits; every `createdAt` / `updatedAt` timestamp must equal `request.time`.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. Unauthenticated write to `/users/user123` or `/classes/cls1` -> `PERMISSION_DENIED`.
2. Verified user A reading `/users/userB` -> `PERMISSION_DENIED`.
3. Student setting `preferredPortal: "teacher"` on `/users/studentA` and attempting to `list` or `get` `/classes/teacherClass1/students` -> `PERMISSION_DENIED`.
4. Teacher B attempting to create/update/delete student roster row inside Teacher A's class `/classes/classA/students/s1` -> `PERMISSION_DENIED`.
5. Spoofed admin email (`email: "lieuvo532106@gmail.com"`, `email_verified: false`) attempting to list `/classes` -> `PERMISSION_DENIED`.
6. Student attempting `list` query on `/classCodes` to enumerate all class codes -> `PERMISSION_DENIED`.
7. Attacker creating `/classCodes/FAKE` pointing to Teacher A's `classId` -> `PERMISSION_DENIED` (blocked by `getAfter` teacherUid match).
8. Student creating `/classes/classA/members/studentA` with spoofed `teacherUid` not matching `/classes/classA.teacherUid` -> `PERMISSION_DENIED`.
9. Shadow field injection (`role: "admin"`, `isVerified: true`) on `/users/userA` or `/classes/c1` -> `PERMISSION_DENIED`.
10. Client-forged `createdAt` or `updatedAt` timestamp not equal to `request.time` -> `PERMISSION_DENIED`.
11. Oversized `fullName` (> 80 chars) or `note` (> 240 chars) in `/classes/c1/students/s1` -> `PERMISSION_DENIED`.
12. Deleting or modifying immutable `teacherUid` / `classId` / `createdAt` on `/classes/{classId}` update -> `PERMISSION_DENIED`.
