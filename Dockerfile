FROM node:20-alpine

WORKDIR /app

# Установить зависимости
COPY package.json package-lock.json* ./
RUN npm install --production

# Скопировать исходники и конфиги
COPY knexfile.js ./
COPY src ./src

# По умолчанию запускаем приложение
CMD ["node", "src/index.js"]
