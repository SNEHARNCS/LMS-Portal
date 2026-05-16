# Use Node.js 20 LTS
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy all source code
COPY . .

# Expose Vite dev server port
EXPOSE 5173

# Start Vite dev server
# host 0.0.0.0 makes it accessible outside the container
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
