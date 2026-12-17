#!/usr/bin/env bash
# Isolated free local development only. Requires Linux host-network Docker.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
fixture_dir="$(mktemp -d -t llc-family.XXXXXXXX)"
suffix="${fixture_dir##*.}"
db="llc-family-db-$suffix"
auth="llc-family-auth-$suffix"
db_port="${LLC_DB_PORT:-54440}"
auth_port="${LLC_AUTH_PORT:-54441}"
app_port="${LLC_PORT:-4320}"
pid=""
cleanup() { [[ -z "$pid" ]] || kill "$pid" 2>/dev/null || true; docker rm -fv "$auth" "$db" >/dev/null 2>&1 || true; }
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
random_secret() { node -e 'process.stdout.write(require("node:crypto").randomBytes(40).toString("hex"))'; }
postgres_password="$(random_secret)"
api_password="$(random_secret)"
provider_password="$(random_secret)"
jwt_secret="$(random_secret)"
auth_origin="http://127.0.0.1:$auth_port"
database_url="postgresql://llc_local_api:$api_password@127.0.0.1:$db_port/llcfamily"
admin_url="postgresql://postgres:$postgres_password@127.0.0.1:$db_port/llcfamily"

docker run -d --name "$db" --network host -e POSTGRES_PASSWORD="$postgres_password" -e POSTGRES_DB=llcfamily \
 postgres@sha256:a0aa83bb6b608d6d3471e79745b6be0fd25f09d1ae6a2ad87bb4b0074816ffbf \
 postgres -p "$db_port" -c listen_addresses=127.0.0.1 >/dev/null
for ((i=0;i<45;i++)); do
 docker exec "$db" pg_isready -q -h 127.0.0.1 -p "$db_port" && break
 sleep 1
done
db_sql() { docker exec -i "$db" psql -p "$db_port" -U postgres -d llcfamily -v ON_ERROR_STOP=1 "$@"; }
{
 printf 'CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN;\n'
 printf "CREATE ROLE llc_local_api LOGIN INHERIT PASSWORD '%s';\n" "$api_password"
 printf "CREATE ROLE llc_local_auth LOGIN NOINHERIT PASSWORD '%s';\n" "$provider_password"
 printf 'CREATE SCHEMA auth AUTHORIZATION llc_local_auth;\n'
} | db_sql > "$fixture_dir/bootstrap.log"
# Google sign-in (optional): export LLC_GOOGLE_CLIENT_ID and LLC_GOOGLE_CLIENT_SECRET from a Google Cloud OAuth
# client whose authorised redirect URI is http://127.0.0.1:$LLC_AUTH_PORT/callback (default port 54441).
google_env=(-e GOTRUE_EXTERNAL_EMAIL_ENABLED=true -e GOTRUE_DISABLE_SIGNUP=true)
google_signin=0
if [[ -n "${LLC_GOOGLE_CLIENT_ID:-}" && -n "${LLC_GOOGLE_CLIENT_SECRET:-}" ]]; then
 google_signin=1
 google_env=(-e GOTRUE_EXTERNAL_EMAIL_ENABLED=true -e GOTRUE_DISABLE_SIGNUP=false
  -e GOTRUE_EXTERNAL_GOOGLE_ENABLED=true -e GOTRUE_EXTERNAL_GOOGLE_CLIENT_ID="$LLC_GOOGLE_CLIENT_ID"
  -e GOTRUE_EXTERNAL_GOOGLE_SECRET="$LLC_GOOGLE_CLIENT_SECRET" -e GOTRUE_EXTERNAL_GOOGLE_REDIRECT_URI="$auth_origin/callback"
  -e GOTRUE_URI_ALLOW_LIST="http://127.0.0.1:$app_port/auth/callback**")
fi
docker run -d --name "$auth" --network host \
 -e GOTRUE_API_HOST=127.0.0.1 -e GOTRUE_API_PORT="$auth_port" -e API_EXTERNAL_URL="$auth_origin" \
 -e GOTRUE_SITE_URL="http://127.0.0.1:$app_port" -e GOTRUE_DB_DRIVER=postgres \
 -e GOTRUE_DB_DATABASE_URL="postgres://llc_local_auth:$provider_password@127.0.0.1:$db_port/llcfamily?search_path=auth" \
 -e GOTRUE_DB_NAMESPACE=auth -e GOTRUE_JWT_SECRET="$jwt_secret" -e GOTRUE_JWT_EXP=3600 \
 -e GOTRUE_JWT_AUD=authenticated -e GOTRUE_JWT_ISSUER="$auth_origin" -e GOTRUE_JWT_ADMIN_ROLES=service_role \
 "${google_env[@]}" \
 supabase/gotrue@sha256:6a916b47af0386b7e0152ca84f3d45d050bf056e449a75a5460b48742fd67822 >/dev/null
for ((i=0;i<45;i++)); do
 if curl -fsS "$auth_origin/health" >/dev/null 2>&1; then break; fi
 if [[ "$(docker inspect "$auth" --format '{{.State.Running}}')" != true ]]; then
   echo 'Local Auth failed during initialization. Review the isolated container logs.' >&2
   exit 1
 fi
 sleep 1
done
curl -fsS "$auth_origin/health" >/dev/null
for migration in database/prototype/{001_family_schema,002_authorization,003_immutable_records}.sql \
 database/supabase/{001_identity_binding,002_local_family_runtime,003_local_consent_history,004_google_parent_registration}.sql; do
 db_sql < "$migration" >> "$fixture_dir/bootstrap.log"
done
db_sql -c 'GRANT llc_local_runtime TO llc_local_api;' >> "$fixture_dir/bootstrap.log"
LLC_LOCAL_AUTH_ORIGIN="$auth_origin" LLC_FIXTURE_ADMIN_DATABASE="$admin_url" \
 LLC_FIXTURE_AUTH_SECRET="$jwt_secret" LLC_FIXTURE_OUTPUT="$fixture_dir/accounts.json" node scripts/seed-local-family.mjs
printf 'Synthetic sign-in file: %s/accounts.json\n' "$fixture_dir"
printf 'Local application: http://127.0.0.1:%s/founder.html\n' "$app_port"
printf 'LLC_FIXTURE_OUTPUT=%q\nLLC_TEST_DATABASE_URL=%q\nLLC_LOCAL_AUTH_ORIGIN=%q\n' \
 "$fixture_dir/accounts.json" "$database_url" "$auth_origin" > "$fixture_dir/test-env"
npm run build
LLC_PORT="$app_port" LLC_DATABASE_URL="$database_url" LLC_LOCAL_AUTH_ORIGIN="$auth_origin" LLC_AUTH_DIRECT=1 \
 LLC_SYNTHETIC_TIMELINE=1 LLC_GOOGLE_SIGNIN="$google_signin" node server/local-family.mjs &
pid=$!
if [[ -n "${LLC_RUN_ISOLATION_TEST:-}" ]]; then
 # CI: run the server, database and browser isolation test against this stack, then tear it down.
 for ((i=0;i<60;i++)); do curl -fsS "http://127.0.0.1:$app_port/founder.html" >/dev/null 2>&1 && break; sleep 1; done
 curl -fsS "http://127.0.0.1:$app_port/founder.html" >/dev/null
 LLC_FIXTURE_OUTPUT="$fixture_dir/accounts.json" LLC_TEST_DATABASE_URL="$database_url" LLC_LOCAL_AUTH_ORIGIN="$auth_origin" \
  LLC_TEST_ORIGIN="http://127.0.0.1:$app_port" LLC_SCREENSHOTS="${LLC_SCREENSHOTS:-}" node tests/local-family-integration.mjs
 exit $?
fi
wait "$pid"
