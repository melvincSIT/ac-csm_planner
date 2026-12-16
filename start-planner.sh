#!/bin/sh
# Serve only the planner's runtime files on loopback.
cd "$(dirname "$0")" || exit 1
exec python3 serve_planner.py --port "${1:-8080}"
