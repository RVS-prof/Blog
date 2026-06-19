FROM node:22

WORKDIR /app

# Копируем package.json только для информации (не для установки)
COPY package*.json ./

# НЕ выполняем npm install внутри контейнера
# RUN npm install

# Копируем весь проект (но node_modules будет перезаписан volume)
COPY . .

# Создаём папку для статики (если нужно)
RUN mkdir -p static

# Не выполняем build, так как будем использовать ts-node/nest start --watch

EXPOSE 5000
EXPOSE 9229

CMD ["npm", "run", "start:dev"]