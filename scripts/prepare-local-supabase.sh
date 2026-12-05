#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
dest="$(mktemp -d)"
mkdir -p "$dest/supabase/migrations"
cp "$root/database/prototype/001_family_schema.sql" "$dest/supabase/migrations/20261205000100_family_schema.sql"
cp "$root/database/prototype/002_authorization.sql" "$dest/supabase/migrations/20261205000200_authorization.sql"
cp "$root/database/prototype/003_immutable_records.sql" "$dest/supabase/migrations/20261205000300_immutable_records.sql"
cp "$root/database/supabase/001_identity_binding.sql" "$dest/supabase/migrations/20261205000400_identity_binding.sql"
printf 'Local migration workspace: %s\n' "$dest"
# No CLI installation, cloud login, database reset or deployment.
