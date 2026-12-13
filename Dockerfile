FROM node:20-slim

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

# Port default Hugging Face Spaces adalah 7860
ENV PORT=7860
EXPOSE 7860

CMD ["npx", "concurrently", "tsx server/index.ts", "tsx server/mabar.ts"]