FROM node:26-alpine
WORKDIR /repo

COPY package.json package-lock.json ./
COPY apps/web/package.json           apps/web/
COPY apps/server/package.json        apps/server/
COPY packages/shared/package.json    packages/shared/
COPY packages/game-core/package.json packages/game-core/
RUN npm ci

COPY . .
RUN npm run build -w apps/server

EXPOSE 4000
CMD ["npm", "run", "start", "-w", "apps/server"]
