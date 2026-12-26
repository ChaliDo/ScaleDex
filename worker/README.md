# ScaleDex catalog uploads — review-only, zero-cost configuration

The existing Firebase Spark production project, Firestore documents/rules, legacy images
and Hosting stay as they are. AshDex uses its own existing Cloudinary environment; do not
alter that account, presets or assets. New/edited ScaleDex records may store an ImageKit URL
in the existing image path fields, including optional package/variant imagePath. No migration,
delete, re-seed or production billing changes.

## Free plans and safety

- Use a dedicated **ImageKit Media Processing + DAM Forever Free** account ($0, 20 GB monthly
  bandwidth, 3 GB fixed DAM storage), **Cloudflare Workers Free** (100,000 requests/day,
  10 ms CPU/request), and Firebase Spark. Do not enable PAYG, paid add-ons, R2, Storage or Blaze.
  Free service limits may stop uploads/delivery; monitor quota, never upgrade automatically.
- Server-side Upload API v1 uses an ImageKit private key via HTTPS Basic Auth. Only the Worker
  has the private key. Prefer a restricted key with media read/write and no account management
  access, if available. Never paste private keys into GitHub, Vite, chat, or client code.
- Worker verifies the actual Firebase ID token with Google's accounts.lookup and permits only
  the configured admin UID. It checks account status, file size (2 MiB), MIME and magic bytes,
  creates unique UUID filenames with overwrite disabled under /scaledex/{boxes,figures,packages},
  and checks the returned ImageKit URL and file path. No anonymous/unsigned upload route.
  The Worker does not access Firestore or log tokens. The catalog images are intentionally public.
- No existing asset is deleted, overwritten, or moved. The app still resolves legacy image
  paths and older URLs, and caches the new remote images after an online view.

## Isolated test setup

1. Cloudflare Worker: scaledex-catalog-upload-test. A dedicated Firebase Spark project,
   scaledex-upload-test, and its web app have been created. Use its Google Auth, not production.
   The committed Wrangler config is test-only; don't deploy it to a production-named Worker.
2. In Worker Settings → Variables and secrets, set FIREBASE_PROJECT_ID=scaledex-upload-test,
   ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173, ADMIN_UID (test Firebase user UID),
   IMAGEKIT_ID (the default endpoint ID shown in https://ik.imagekit.io/<id>), and secrets
   FIREBASE_API_KEY (test project's public web key; allow Identity Toolkit) and IMAGEKIT_PRIVATE_KEY.
   The missing variables fail closed. Do not copy production UID, keys, data, or origins.
3. Use an isolated local test application: `npm ci`, then `npm run dev -- --mode upload-test`.
   This explicit mode is hard-wired to the separate test Firebase project. In
   .env.upload-test.local set VITE_CATALOG_UPLOAD_URL=https://scaledex-catalog-upload-test.chalicosplay.workers.dev
   and VITE_TEST_ADMIN_UID=<test user UID>. Without a test UID the admin interface is disabled.
   Google sign-in is enabled on the test project. Sign in and obtain the UID from test Authentication.
   For catalog form testing, create an empty Spark Firestore only in this test project with
   restrictive test rules and synthetic records. Never copy or use production records for testing.
   An ordinary production build preserves its original Firebase configuration. Never publish a
   test-mode build to production.
4. Run `node --test tests/catalog-upload.test.mjs`, `npm run lint`, `npm run build` and
   `npm run build -- --mode upload-test`. These are local/mocked tests, not real provider verification.
   Verify actual mobile camera/gallery, set/figure/fixed package/variant forms, admin/non-admin,
   quota failures, offline behavior and 2 MiB upload within the Workers Free CPU limit.
   HEIC is unsupported; use JPG, PNG, or WebP.

## Before production

Review current production Firestore rules independently: catalog writes must be admin-only.
Create a read-only backup and verify restore plan without enabling billing. Do not merge or
deploy production until owner explicitly approves and real isolated integration tests pass.
Then configure the production-specific Worker and frontend endpoint in the approved rollout.
No automatic upgrade, migration, or deletion. A failed database write after successful upload
may leave an orphan; cleanup is manual and requires separate review.

References:
- https://imagekit.io/plans/
- https://imagekit.io/docs/api-keys
- https://imagekit.io/docs/api-overview
- https://imagekit.io/docs/integration/javascript
- https://developers.cloudflare.com/workers/platform/limits/
- https://docs.cloud.google.com/identity-platform/docs/reference/rest/v1/accounts/lookup
