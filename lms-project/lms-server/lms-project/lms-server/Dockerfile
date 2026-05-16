# Use Node.js 20 LTS
FROM node:20-alpine

WORKDIR /app

# Copy package files first (for Docker layer caching)
COPY package*.json ./

# Install ALL dependencies including devDependencies
RUN npm install

# Copy all source code
COPY . .

# Create uploads directory
RUN mkdir -p uploads/pdfs

# Expose the port
EXPOSE 5000

# Use nodemon for hot reload
CMD ["npx", "nodemon", "src/server.js"]
