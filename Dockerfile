FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY server/package*.json ./server/
COPY client/package*.json ./client/

# Install root deps
RUN npm install

# Install server deps and generate Prisma
WORKDIR /app/server
RUN npm install
RUN npx prisma generate

# Build client
WORKDIR /app/client
RUN npm install
RUN npm run build

# Set working dir back to server for production
WORKDIR /app
ENV NODE_ENV=production

EXPOSE 3001

CMD ["sh", "-c", "cd server && npm run build && npm start"]
