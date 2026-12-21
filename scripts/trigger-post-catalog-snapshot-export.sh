#!/usr/bin/env bash
# Dispatches GitHub Actions "Weekly Snapshot Update" after CircleCI catalog sync.
# Requires GITHUB_SNAPSHOT_DISPATCH_TOKEN (fine-grained or classic PAT with repo + actions).
set -euo pipefail

REPO="${GITHUB_REPOSITORY:-andrewtryder/snhu-tools}"
TOKEN="${GITHUB_SNAPSHOT_DISPATCH_TOKEN:-}"

if [ -z "$TOKEN" ]; then
  echo "[snapshot-dispatch] GITHUB_SNAPSHOT_DISPATCH_TOKEN not set; skipping GitHub Actions dispatch."
  exit 0
fi

SOURCE="${1:-circleci-catalog-sync}"
PAYLOAD_TOKEN="${SNAPSHOT_DISPATCH_PAYLOAD_TOKEN:-}"

BODY=$(node -e '
  const source = process.argv[1];
  const token = process.argv[2];
  const payload = { source };
  if (token) payload.token = token;
  console.log(JSON.stringify({ event_type: "post-catalog-sync", client_payload: payload }));
' "$SOURCE" "$PAYLOAD_TOKEN")

curl -fsS -X POST \
  -H "Accept: application/vnd.github+json" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "X-GitHub-Api-Version: 2022-11-28" \
  "https://api.github.com/repos/${REPO}/dispatches" \
  -d "$BODY"

echo "[snapshot-dispatch] Dispatched post-catalog-sync to ${REPO} (source=${SOURCE})."