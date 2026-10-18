#!/usr/bin/env bash
# Build the app and deploy it to S3 + CloudFront (tradeuni.app).
#
# One-time setup (see DEPLOY.md for the full walkthrough):
#   - S3 bucket, private, read via a CloudFront Origin Access Control
#   - CloudFront distribution with custom error responses:
#       403 -> /index.html (200), 404 -> /index.html (200)
#     (required for client-side routing on /play)
#   - AWS CLI configured (`aws configure` or `aws sso login`) with
#     credentials that can write to the bucket and invalidate CloudFront
#   - .env.deploy in this directory (gitignored) with S3_BUCKET,
#     CLOUDFRONT_DISTRIBUTION_ID and VITE_META_PIXEL_ID. Supabase
#     settings come from .env.local, which Vite loads on its own.
#
# Usage:
#   ./scripts/deploy.sh            build, upload, invalidate
#   ./scripts/deploy.sh --dry-run  build and show what would upload, change nothing

set -euo pipefail
cd "$(dirname "$0")/.."

DRY_RUN=""
if [ "${1:-}" = "--dry-run" ]; then
  DRY_RUN="--dryrun"
fi

if [ -f ".env.deploy" ]; then
  # set -a exports everything sourced, so the VITE_ vars in here
  # actually reach `npm run build` (plain `source` would not).
  set -a
  # shellcheck disable=SC1091
  source .env.deploy
  set +a
fi

: "${S3_BUCKET:?Set S3_BUCKET in .env.deploy, e.g. S3_BUCKET=tradeuni-app-prod}"
: "${CLOUDFRONT_DISTRIBUTION_ID:?Set CLOUDFRONT_DISTRIBUTION_ID in .env.deploy}"
: "${VITE_META_PIXEL_ID:?Set VITE_META_PIXEL_ID in .env.deploy, or the live site sends no funnel events}"

# Only ship committed code, so every live build maps to one commit and
# the funnel numbers can be tied back to exactly what players saw.
if [ -n "$(git status --porcelain -- .)" ]; then
  echo "Uncommitted changes in $(pwd). Commit or stash them first." >&2
  git status --short -- . >&2
  exit 1
fi
COMMIT="$(git rev-parse --short HEAD)"
BRANCH="$(git rev-parse --abbrev-ref HEAD)"
echo "==> Deploying ${BRANCH}@${COMMIT}"

echo "==> Building production bundle"
npm run build

# Hashed files under assets/ never change once built, so browsers can
# keep them for a year. Everything else (index.html, the service worker,
# the manifest) must be re-checked on every visit, or players can stay
# stuck on an old version after a deploy.
echo "==> Uploading hashed assets (long cache)"
aws s3 sync dist/assets "s3://${S3_BUCKET}/assets" $DRY_RUN \
  --cache-control "public, max-age=31536000, immutable"

echo "==> Uploading everything else (no cache)"
aws s3 sync dist/ "s3://${S3_BUCKET}" $DRY_RUN --delete \
  --exclude "assets/*" \
  --cache-control "no-cache"

# Old hashed assets are removed last, after the new index.html that
# stops referencing them is already live.
echo "==> Removing stale assets"
aws s3 sync dist/assets "s3://${S3_BUCKET}/assets" $DRY_RUN --delete

if [ -n "$DRY_RUN" ]; then
  echo "==> Dry run: nothing uploaded, no invalidation created."
  exit 0
fi

echo "==> Creating CloudFront invalidation"
aws cloudfront create-invalidation \
  --distribution-id "${CLOUDFRONT_DISTRIBUTION_ID}" \
  --paths "/*" \
  --query 'Invalidation.Id' --output text

# One line per deploy, so the ads script (and you) can see what's live.
echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) ${BRANCH} ${COMMIT}" >> .deploy-history
echo "==> Live in about a minute: https://tradeuni.app/play (${COMMIT})"
