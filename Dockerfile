FROM node:21-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build

FROM node:21-alpine AS production

WORKDIR /app

# Add package.json copy here
COPY --from=build /app/package*.json ./
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY .env .env

EXPOSE 4000

CMD ["node", "dist/index.js"]