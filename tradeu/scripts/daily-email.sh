#!/usr/bin/env bash
# Ship and test the Daily Inspection email Lambda (aws/daily-email/).
# The stack itself (aws/daily-email.yaml) is created once in the
# CloudFormation console; this only updates its code.
#
# Usage:
#   ./scripts/daily-email.sh deploy            upload aws/daily-email/index.mjs
#   ./scripts/daily-email.sh test you@x.com    send today's email to one address
#   ./scripts/daily-email.sh test you@x.com 2  send the 25-day path's Day 2 email instead
#   ./scripts/daily-email.sh logs              the last day of logs
set -euo pipefail
cd "$(dirname "$0")/.."

FUNCTION=tradeu-daily-email
STACK=tradeu-daily-email
REGION=us-east-1

# The run key is the stack's random id (see RUN_KEY in the template).
run_key() {
  aws cloudformation describe-stacks --region "$REGION" --stack-name "$STACK" \
    --query 'Stacks[0].StackId' --output text | cut -d/ -f3
}

case "${1:-}" in
  deploy)
    tmp="$(mktemp -d)"
    cp aws/daily-email/index.mjs "$tmp/"
    cp src/lessons/path-titles.json "$tmp/"
    (cd "$tmp" && zip -q function.zip index.mjs path-titles.json)
    aws lambda update-function-code --region "$REGION" --function-name "$FUNCTION" \
      --zip-file "fileb://$tmp/function.zip" --query 'LastModified' --output text
    echo "Deployed. Give it ~10 seconds before a test send."
    ;;
  test)
    to="${2:?Usage: $0 test you@example.com [path-day]}"
    day="${3:-null}"
    payload="$(printf '{"action":"test","key":"%s","to":"%s","day":%s}' "$(run_key)" "$to" "$day")"
    out="$(mktemp)"
    aws lambda invoke --region "$REGION" --function-name "$FUNCTION" \
      --cli-binary-format raw-in-base64-out --payload "$payload" "$out" --query 'FunctionError' --output text
    cat "$out"; echo
    ;;
  logs)
    aws logs tail "/aws/lambda/$FUNCTION" --region "$REGION" --since 1d
    ;;
  *)
    sed -n '2,10p' "$0"
    exit 1
    ;;
esac
