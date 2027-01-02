#!/usr/bin/env bash
set -euo pipefail

sha="$(git rev-parse HEAD)"
started="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
gh workflow run stackcp.yml --ref main

run_id=''
for attempt in $(seq 1 30); do
  run_id="$(gh api "repos/${GITHUB_REPOSITORY}/actions/workflows/stackcp.yml/runs?event=workflow_dispatch&per_page=20" \
    --jq ".workflow_runs | map(select(.head_sha == \"$sha\" and .created_at >= \"$started\")) | first | .id // empty")"
  if [[ -n "$run_id" ]]; then break; fi
  sleep 10
done
if [[ -z "$run_id" ]]; then
  echo 'StackCP deployment was dispatched but its run could not be located.' >&2
  exit 1
fi
echo "StackCP deployment: https://github.com/${GITHUB_REPOSITORY}/actions/runs/${run_id}"
gh run watch "$run_id" --exit-status

