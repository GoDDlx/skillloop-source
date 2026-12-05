# SkillLoop API reference

Routes use JSON except multipart project-file uploads. Authenticated endpoints require a valid `skillloop_session` cookie; browser mutations enforce same-origin when `Origin` is present. Permission checks run on the server. Validation failures use `{ "error": "..." }`.

## Auth (`/api/auth`)

- `POST /register` — `{ name, username, email, password, terms: true }`; creates an unverified STUDENT and sends email verification.
- `GET /verify?token=...` — consumes a 24-hour one-use token; redirects to verification status.
- `POST /resend` — `{ email }`; generic response to avoid account discovery.
- `POST /login` — `{ email, password }`; sets an HttpOnly session cookie. Unverified users cannot sign in.
- `POST /logout` — revokes current session.
- `GET /me` — minimal current identity.
- `POST /forgot-password` — `{ email }`; generic response.
- `POST /reset-password` — `{ token, password }`; updates hash and revokes sessions.

## Account (`/api/account`)

- `PATCH /profile` — `{ name, bio }`.
- `POST /change-password` — `{ currentPassword, newPassword }`; signs out other sessions.
- `POST /logout-all` — revokes all sessions and clears current cookie.
- `POST /deactivate` — `{ password, confirm: true }`.
- `GET|PATCH /preferences` — read/update in-app project/community notification preferences.

## Courses and assessments

- `GET /api/courses?q=&category=&difficulty=&sort=popular` — published course discovery.
- `GET /api/courses/:courseId/progress` — current enrollment and completed lesson IDs.
- `POST /api/courses/:courseId/enroll` — verified student enrollment (idempotent).
- `POST /api/courses/:courseId/lessons/:lessonId/complete` — membership-checked completion, computes progress and eligibility.
- `GET|POST /api/courses/:courseId/assignments` — enrolled student list/submissions; course owner/instructor can create.
- `POST /api/assignments/:assignmentId/submit` — `{ content }`; verifies enrollment and deadline.
- `PATCH /api/instructor/submissions/:submissionId` — `{ grade, feedback }`; course instructor/admin only.
- `GET|POST /api/courses/:courseId/quizzes` — enrolled student reads questions (not answers); instructor creates quiz/questions.
- `POST /api/quizzes/:quizId/attempts` — `{ answers: { [questionId]: answer } }`; answers are scored server-side.
- `GET /api/certificates` — current learner certificates.
- `GET /certificates/:publicId` — public certificate verification and print/save-as-PDF page.

## Instructor

- `GET|POST /api/instructor/courses` — instructor’s courses; POST creates an unpublished draft.
- `PATCH /api/instructor/courses/:courseId` — edit course metadata. Only ADMIN can change `published`.
- `POST /api/instructor/courses/:courseId/modules` — `{ title, lessons: [{ title, content }] }`.

## Projects/files

- `GET|POST /api/projects` — visible public/member projects; create `{ title, description, isPublic }`.
- `GET /api/projects/:projectId` — public overview, or private workspace for active members/invitees; project task/file/activity details are member-scoped.
- `POST /api/projects/:projectId/join` — joins public project.
- `POST /api/projects/:projectId/invite` — `{ username }`; owner/admin invites verified learner and sends notification/email.
- `POST /api/projects/:projectId/accept` — accept current user’s invitation.
- `GET|POST|PATCH /api/projects/:projectId/tasks` — task board; PATCH `{ taskId, status?, title?, assigneeId? }`.
- `GET|POST /api/projects/:projectId/files` — list/upload multipart field `file`; 10 MB max and MIME/signature validation.
- `GET /api/projects/:projectId/files/:fileId` — private member-only download.

## Community

- `GET|POST /api/discussions?q=&category=` — list/search or create categorized post.
- `GET /api/discussions/:discussionId` — visible post with comments/replies.
- `POST /api/discussions/:discussionId/comments` — `{ body, parentId? }`.
- `POST /api/discussions/:discussionId/like` — toggle current user like.
- `POST /api/discussions/:discussionId/report` — `{ reason }`.
- `PATCH /api/discussions/:discussionId/moderate` — `{ hidden }`; MODERATOR/ADMIN only.

## Messaging and notifications

- `GET|POST /api/messages` — list conversations; create `{ projectId }`, `{ username }` direct message, or `{ groupTitle, usernames }` group.
- `GET|POST /api/messages/:conversationId` — read/send `{ content }`; server verifies conversation membership on every request.
- `GET /api/notifications` — list notifications and unread count; optional `?unread=true`.
- `PATCH /api/notifications` — `{ ids: [...] }` or `{ all: true }` mark read.
- `DELETE /api/notifications` — `{ id }` or `{ all: true }`.

## AI

- `GET /api/ai/conversations` — current user’s chat list.
- `GET /api/ai/conversations/:conversationId` — owned history only.
- `POST /api/ai/chat` — `{ message, conversationId?, mode? }`, where mode is `TUTOR|CODE|QUIZ|ROADMAP|SUMMARY|PROJECT`. Requires a server-only `OPENAI_API_KEY`; returns an explicit 503 if absent. Rate-limited and persisted with usage metadata.

## Administration

- `GET /api/admin/overview` — database-backed counts (ADMIN).
- `GET /api/admin/users?q=&role=` — user search (ADMIN).
- `PATCH /api/admin/users/:userId` — `{ role?, isActive? }`; ADMIN plus audit log.
- `GET /api/admin/courses` and `PATCH /api/admin/courses/:courseId` — draft review/publish (ADMIN).
- `GET /api/admin/reports` and `PATCH /api/admin/reports/:reportId` — report review (ADMIN/MODERATOR).
