#!/usr/bin/env bash
# Download the S3 images referenced by the bundled mock JSON into public/mock/images/,
# then rewrite every S3 URL in public/mock/api/**.json to a local /mock/images/... path.
# Run once while prod S3 (daedongje-s3) is still alive. Idempotent: existing files skip.
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
API="$ROOT/public/mock/api"
IMG="$ROOT/public/mock/images"
HOST="https://daedongje-s3.s3.ap-northeast-2.amazonaws.com"
mkdir -p "$IMG"
LOG() { echo "[$(date +%H:%M:%S)] $*"; }

LOG "extracting unique image URLs from $API ..."
URLS=$(grep -rhoE "$HOST/[A-Za-z0-9/_.-]+\.(webp|png|jpe?g|gif|svg)" "$API" | sort -u)
TOTAL=$(echo "$URLS" | grep -c . )
LOG "found $TOTAL unique image URLs"

i=0; ok=0; fail=0
while IFS= read -r url; do
  [ -z "$url" ] && continue
  i=$((i+1))
  rel="${url#$HOST/}"            # e.g. images/booth/uuid.webp
  out="$IMG/${rel#images/}"      # store under public/mock/images/<booth|menu|...>/uuid.webp
  mkdir -p "$(dirname "$out")"
  if [ -s "$out" ]; then ok=$((ok+1)); else
    code=$(curl -sS -m 30 -o "$out.tmp" -w "%{http_code}" "$url" 2>/dev/null)
    if [ "$code" = "200" ] && [ -s "$out.tmp" ]; then
      mv "$out.tmp" "$out"; ok=$((ok+1))
    else
      rm -f "$out.tmp"; fail=$((fail+1)); echo "$url http=$code" >> "$IMG/_errors.txt"
    fi
  fi
  [ $((i%50)) -eq 0 ] && LOG "  $i/$TOTAL (ok=$ok fail=$fail)"
done <<< "$URLS"
LOG "download done: ok=$ok fail=$fail total=$TOTAL"

LOG "rewriting URLs in JSON ($HOST/images/... -> /mock/images/...) ..."
# /images is dropped so the URL maps to public/mock/images/<booth|...>
find "$API" -name '*.json' -print0 | xargs -0 perl -pi -e "s#\Q$HOST\E/images/#/mock/images/#g"
LOG "rewrite done. remaining S3 refs: $(grep -rl "$HOST" "$API" | wc -l | tr -d ' ') files"
