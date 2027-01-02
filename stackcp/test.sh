set -euo pipefail
dir=$(mktemp -d)
trap 'kill "$pid" 2>/dev/null || true; rm -rf "$dir"' EXIT
cp stackcp/h121.php "$dir/"
mkdir "$dir/.h121"
echo '[{"type":"news","slug":"test"}]' > "$dir/search-index.json"
printf '<?php exit; ?>\n{}' > "$dir/.h121/baseline.php"
printf '<?php exit; ?>\n{"enabled":false}' > "$dir/.h121/status.php"
sed -i "s/602b8b9b62f776760168f7731029f07ece88c580fc024e223de803bf067b7f28/$(printf fixture | sha256sum | cut -d' ' -f1)/" "$dir/h121.php"
H121_FORM_TEST=1 php -S 127.0.0.1:8910 "$dir/h121.php" &
pid=$!
sleep 1
base=http://127.0.0.1:8910/h121-api
curl -fsS -H 'Authorization: Bearer fixture' "$base/social-health" | jq -e '.enabled == false'
post(){
 curl -fsS -H 'Host: hospitality121.com' -H 'Origin: https://hospitality121.com' -H 'Content-Type: application/json' -d '{"slug":"test","session":"e040fc13-9c49-49d0-9108-1b82e114f682"}' "$base/article-views"
}
post | jq -e '.recorded == true and .counts.test == 1'
post | jq -e '.recorded == false and .counts.test == 1'
curl -fsS "$base/article-views?slugs=test" | jq -e '.counts.test == 1'
curl -fsS -H 'Host: hospitality121.com' -H 'Origin: https://hospitality121.com' -H 'Content-Type: application/x-www-form-urlencoded' --data-urlencode 'form-name=contact' --data-urlencode 'name=Site Test' --data-urlencode 'email=test@example.com' --data-urlencode 'enquiry=general' --data-urlencode 'message=Checking that the StackCP contact form endpoint accepts valid submissions.' http://127.0.0.1:8910/h121-form | jq -e '.ok == true'
test "$(find "$dir/.h121/enquiries" -type f | wc -l)" -eq 1
grep -l 'Checking that the StackCP contact form' "$dir"/.h121/enquiries/*.php >/dev/null
curl -fsS -H 'Host: hospitality121.com' -H 'Origin: https://hospitality121.com' -H 'Content-Type: application/x-www-form-urlencoded' --data-urlencode 'form-name=resource-download' --data-urlencode 'name=Site Test' --data-urlencode 'email=test@example.com' --data-urlencode 'company=Example Hotel' --data-urlencode 'role=Manager' --data-urlencode 'report=state-of-hospitality-tech-2026' http://127.0.0.1:8910/h121-form | jq -e '.ok == true'
test "$(find "$dir/.h121/enquiries" -type f | wc -l)" -eq 2
test "$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8910/.h121/enquiries/test.php)" -eq 404
