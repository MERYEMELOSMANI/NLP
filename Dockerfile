FROM node:20-slim

WORKDIR /app

# Copy package files
COPY PROJECT/package*.json ./PROJECT/
COPY PRESENTATION/package*.json ./PRESENTATION/

# Install dependencies including dev dependencies needed for build
RUN cd PROJECT && npm install --include=dev
RUN cd PRESENTATION && npm install --include=dev

# Copy project files
COPY . .

# Build frontend apps
RUN cd PROJECT && npm run build
RUN cd PRESENTATION && npm run build

# Configure runtime environment
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000
EXPOSE 3000

# Start server
WORKDIR /app/PROJECT
CMD ["npx", "tsx", "server.ts"]
