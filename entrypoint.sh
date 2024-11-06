#!/bin/sh

# Navigate to the app directory
cd /app

# Start the application in the background
yarn run start:staging &

# Get the PID of the last background process
APP_PID=$!

# Run migration and seed scripts
yarn run migration:undo:staging
yarn run migration:staging
yarn run seed:staging

# Wait for the background application to finish
wait $APP_PID

