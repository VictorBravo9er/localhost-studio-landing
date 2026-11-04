#!/bin/sh
set -e

# Graceful termination handler
cleanup() {
    rm -f /tmp/supabase-ready
    echo ""
    echo "🛑 Shutting down local Supabase development containers..."
    supabase stop 2>/dev/null || npx --yes supabase stop 2>/dev/null || true
    echo "✅ Local Supabase development server stopped."
    exit 0
}

# Trap termination signals from Docker Compose lifecycle
trap cleanup INT TERM HUP EXIT

echo "🚀 Starting local Supabase development server..."
supabase start || npx --yes supabase start

echo "🔄 Synchronizing migrations and refreshing PostgREST schema cache..."
supabase db push --include-all --yes 2>/dev/null || true

touch /tmp/supabase-ready
echo "✅ Local Supabase development server is running and ready."

# Keep container alive and wait for termination signal
while true; do
    sleep 2 &
    wait $!
done
