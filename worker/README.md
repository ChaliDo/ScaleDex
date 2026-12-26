# ScaleDex catalog uploads — review-only, zero-cost configuration

The Firebase Spark project, existing documents, image files and Hosting stay as they are.
No migration, delete, re-seed or billing changes. New/edited records may store a Cloudinary
URL in the existing `boxImagePath` / `imagePath` fields, and optionally in package/variant
`imagePath`. Old package images continue resolving by the same file naming convention.

## Before any deployment

- Confirm an account is on **Cloudinary Free**, no card or paid add-ons, and **Cloudflare Workers Free**. Do not enable PAYG, R2, Firebase Storage or Blaze.
- Cloudinary Free: 25 credits shared between storage, image bandwidth and transformations; one credit equals 1 GB image bandwidth, 1 GB storage or 1,000 transformations. If usage exceeds quota, delivery/upload may eventually be disabled. Monitor usage; don't upgrade automatically.
- Workers Free: 100,000 requests/day, 10 ms CPU/request. This proxy enforces 2 MiB JPG/PNG/WebP and no overwrite. Real uploads on Free must be tested, including CPU limits.
- Use a dedicated Cloudinary product environment/account with **no unsigned upload presets**, no paid add-ons, no default upload transformations/backups that consume unnecessary credits. The public catalogue URL is intentional. API credentials must never enter Git, Vite env or client.
- Only deploy Worker after owner approval. Use a separate test Firebase project/admin and Cloudinary test environment first; update vars and secrets for testing. Do not point a local test at production Firestore.
- Set Worker secrets via Cloudflare dashboard or Wrangler secrets: FIREBASE_API_KEY (matching Firebase project's public web API key; Identity Toolkit API must be allowed), CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET. Configure exact ALLOWED_ORIGINS (include localhost only for isolated tests).
- Set VITE_CATALOG_UPLOAD_URL to the deployed Worker HTTPS base URL in the frontend build environment. Without it, the picker is disabled and current legacy workflow still works.
- Worker verifies project/expiry claims and calls Google's accounts.lookup with the actual Firebase ID token. Only the configured admin UID can upload. It checks disabled/revoked accounts, validates MIME/size/magic bytes and requests unique non-overwriting assets. No unsigned Cloudinary preset. The Worker does not access Firestore or log tokens/passwords.
- Review the current production Firestore rules independently: writes to sets, figures and packages must remain admin-only. No rules change is made here. Check existing Firebase export/backup options without enabling billing; use a read-only local export under owner supervision if needed, not a reseed. Do not merge/deploy until backup and/or restore plan reviewed.

## Tests and rollout

Run `node --test tests/catalog-upload.test.mjs`, `npm ci`, `npm run lint`, `npm run build`.
Test non-admin rejection, invalid and oversized files, offline/failed upload, create/edit set and figure,
fixed package and each variant, no-file metadata edits, legacy image paths, existing package ownership,
cached display on mobile, and failure before Firestore save. Use test project only.
No production deploy, no live records mutated by this branch.

Only after review and explicit go-ahead, configure a free Worker and frontend endpoint, then deploy Hosting
once. Future catalogue uploads need no redeploy. Cloudinary images first need to be viewed online before
being available in the limited runtime cache. The app does not delete existing or orphaned remote images:
a failed database write after a successful upload may leave an unused asset; manual review/cleanup only.
HEIC is unsupported; use JPG, PNG or WebP. Free service quotas and availability are not indefinite guarantees.

References:
- https://cloudinary.com/pricing
- https://cloudinary.com/documentation/billing_and_plans
- https://cloudinary.com/documentation/authentication_signatures
- https://developers.cloudflare.com/workers/platform/limits/
- https://docs.cloud.google.com/identity-platform/docs/reference/rest/v1/accounts/lookup
