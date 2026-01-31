FROM node:22

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3000

# command ditaruh di docker-compose.yml supaya bisa init DB dulu
# CMD ["node", "server.js"]
