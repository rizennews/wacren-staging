FROM node:22-slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
# devDependencies kept on purpose: prisma CLI (migrate deploy) and ts-node (seed) are needed at runtime
RUN npm ci --include=dev
COPY . .
RUN npx prisma generate && npm run build
RUN mkdir -p /data/uploads && chown -R node:node /data /app
USER node
EXPOSE 4000
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main.js"]
