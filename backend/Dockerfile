FROM node:22-slim
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npx prisma generate && npm run build
ENV NODE_ENV=production
EXPOSE 4000
# db push keeps the container self-contained; use `prisma migrate deploy` once you commit migrations.
CMD ["sh", "-c", "npx prisma db push --skip-generate && node dist/src/server.js"]
