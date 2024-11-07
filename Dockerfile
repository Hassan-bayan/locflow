# Use the official Node.js image based on Alpine Linux
FROM node:20-alpine
# Set the working directory
WORKDIR /app
# Install Yarn
RUN apk add --no-cache yarn
# Copy package.json and yarn.lock files
COPY package.json yarn.lock ./
# Install dependencies
RUN yarn install
# Copy the rest of the application code
COPY . .
# Build the application
RUN yarn build
# Expose the application port
EXPOSE 8000
# Copy the entrypoint script
COPY entrypoint.sh /usr/local/bin/
# Ensure the entrypoint script is executable
RUN chmod +x /usr/local/bin/entrypoint.sh
# Use the entrypoint script
ENTRYPOINT ["entrypoint.sh"]
