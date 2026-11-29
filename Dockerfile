FROM node:20-slim AS builder

WORKDIR /app

# ── Layer-cached: only re-runs when package.json changes ──────────────────────
COPY PROJECT/package*.json ./PROJECT/
COPY finsight_PRESENTATION_NEW/package*.json ./finsight_PRESENTATION_NEW/
RUN cd PROJECT && npm ci --include=dev
RUN cd finsight_PRESENTATION_NEW && npm install --include=dev --legacy-peer-deps

# ── Source files ───────────────────────────────────────────────────────────────
COPY PROJECT ./PROJECT
COPY finsight_PRESENTATION_NEW ./finsight_PRESENTATION_NEW

# ── Build both frontend apps ───────────────────────────────────────────────────
RUN cd PROJECT && npm run build
RUN cd finsight_PRESENTATION_NEW && npm run build

# ── Pre-compile server TypeScript → JS so startup is instant ──────────────────
RUN cd PROJECT && npx tsc --outDir dist-server --module nodenext --moduleResolution nodenext --target esnext --skipLibCheck server.ts 2>/dev/null || true

# ── Slim production image ──────────────────────────────────────────────────────
FROM node:20-slim

WORKDIR /app

# Production deps only for the server
COPY PROJECT/package*.json ./PROJECT/
RUN cd PROJECT && npm ci --omit=dev

# Copy built assets
COPY --from=builder /app/PROJECT/dist ./PROJECT/dist
COPY --from=builder /app/finsight_PRESENTATION_NEW/dist ./finsight_PRESENTATION_NEW/dist

# Copy data + server source (tsx fallback if tsc output missing)
COPY --from=builder /app/PROJECT/data ./PROJECT/data
COPY --from=builder /app/PROJECT/src ./PROJECT/src
COPY PROJECT/server.ts ./PROJECT/server.ts
COPY PROJECT/tsconfig.json ./PROJECT/tsconfig.json

# presentation_finsight_nlp_genai.html for /slides route
COPY presentation_finsight_nlp_genai.html ./presentation_finsight_nlp_genai.html

# Install tsx for runtime TS execution (lightweight)
RUN npm install -g tsx

ENV NODE_ENV=production
ENV HOST=0.0.0.0
EXPOSE 3000

WORKDIR /app/PROJECT
CMD ["tsx", "server.ts"]
