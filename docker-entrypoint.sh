#!/bin/sh
set -e

# Apply pending migrations before the API starts.
node ./node_modules/typeorm/cli.js -d dist/database/data-source.js migration:run

# Optional demo data; the seed is idempotent and refuses NODE_ENV=production.
if [ "$SEED" = "true" ]; then
  node dist/database/seeds/seed.js
fi

exec "$@"
