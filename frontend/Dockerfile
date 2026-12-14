FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ARG VITE_PORT=4173
ARG VITE_API_BASE_URL=http://localhost:8000/api/v1
ENV VITE_PORT=$VITE_PORT
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

RUN npm run build

EXPOSE ${VITE_PORT}

CMD ["sh", "-c", "npm run preview -- --port ${VITE_PORT:-4173} --host 0.0.0.0"]
