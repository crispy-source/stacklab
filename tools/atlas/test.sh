#!/bin/bash
# Build, TypeScript, toată suita în Chromium și testele Atlas în Firefox, în paralel, pe porturi separate.
# Peste 7 browsere cu randare software, testele Firefox lente (NEXUS) depășesc timpul numai din cauza încărcării.
cd "$(dirname "$0")/../.." && npm run build || exit 1
mkdir -p test-results
run() { # nume, port, argumente Playwright
  local name=$1 port=$2; shift 2
  STACKLAB_PREVIEW_PORT=$port npx playwright test "$@" --fully-parallel --retries=1 --reporter=line \
    --output="test-results/$name" > "test-results/$name.log" 2>&1
}
run chromium "${PORT_CHROMIUM:-8181}" --workers=4 & c=$!
run firefox "${PORT_FIREFOX:-8182}" tests/e2e/atlas --browser=firefox --workers=3 & f=$!
wait $c; c=$?
wait $f; f=$?
for name in chromium firefox; do
  echo "=== $name"
  grep -vE '^(.\[[0-9;]*[A-Za-z])*\[[0-9]+/' "test-results/$name.log" | tail -n 70
done
exit $((c || f))
