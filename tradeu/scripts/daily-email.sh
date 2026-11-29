#!/usr/bin/env bash
# Ship and test the Daily Inspection email Lambda (aws/daily-email/).
# The stack itself (aws/daily-email.yaml) is created once in the
# CloudFormation console; this only updates its code.
#
# Usage:
#   ./scripts/daily-email.sh deploy            upload aws/daily-email/index.mjs
#   ./scripts/daily-email.sh test you@x.com    send today's email to one address
#   ./scripts/daily-email.sh test you@x.com learner  the version with the "continue my lessons" link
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
    (cd "$tmp" && zip -q function.zip index.mjs)
    aws lambda update-function-code --region "$REGION" --function-name "$FUNCTION" \
      --zip-file "fileb://$tmp/function.zip" --query 'LastModified' --output text
    echo "Deployed. Give it ~10 seconds before a test send."
    ;;
  test)
    to="${2:?Usage: $0 test you@example.com [learner]}"
    learner=false; [ "${3:-}" = learner ] && learner=true
    payload="$(printf '{"action":"test","key":"%s","to":"%s","learner":%s}' "$(run_key)" "$to" "$learner")"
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
