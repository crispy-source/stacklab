#!/bin/bash
# Verificare rapidă în timpul dezvoltării: build, TypeScript și testele Atlas în Chromium, cu 3 browsere.
# Nu înlocuiește suita completă (test.sh), care rulează la validarea finală.
cd "$(dirname "$0")/../.." && npm run build || exit 1
mkdir -p test-results
STACKLAB_PREVIEW_PORT=${PORT_CHROMIUM:-8181} npx playwright test tests/e2e/atlas tests/e2e/memory --workers=3 --fully-parallel \
  --retries=1 --reporter=line --output=test-results/dev-out > test-results/dev.log 2>&1
code=$?
grep -vE '^(.\[[0-9;]*[A-Za-z])*\[[0-9]+/' test-results/dev.log | tail -n 80
exit $code
