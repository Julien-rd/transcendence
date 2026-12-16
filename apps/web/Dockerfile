
FROM node:26-alpine

WORKDIR /repo

COPY package.json package-lock.json ./
COPY apps/web/package.json           apps/web/
COPY apps/server/package.json        apps/server/
COPY packages/shared/package.json    packages/shared/
COPY packages/game-core/package.json packages/game-core/

RUN npm ci

COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build -w apps/web

EXPOSE 3000
CMD ["npm", "run", "start", "-w", "apps/web", "--", "-H", "0.0.0.0"]