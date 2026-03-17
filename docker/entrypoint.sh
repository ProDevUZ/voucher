#!/bin/sh
set -e

echo "Applying Prisma schema..."
npx prisma db push

echo "Starting Next.js..."
exec npm run start
