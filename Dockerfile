# ---- Etapa 1: dependencias ----
# Se separa en su propia etapa/capa para aprovechar el caché de Docker:
# si solo cambia el código fuente (no package.json), esta etapa no se
# vuelve a ejecutar en el próximo build.
FROM node:20-alpine AS deps

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

# ---- Etapa 2: imagen final de producción ----
FROM node:20-alpine AS production

WORKDIR /app

# Copia solo node_modules ya instalado (sin devDependencies) desde la
# etapa anterior, y el código fuente.
COPY --from=deps /app/node_modules ./node_modules
COPY package*.json ./
COPY src ./src

# Carpetas necesarias en runtime (uploads y logs se montan como volumen
# en docker-compose, pero deben existir igual dentro de la imagen).
RUN mkdir -p uploads logs

ENV NODE_ENV=production

# Usuario sin privilegios (la imagen oficial de node ya lo incluye).
# Evita correr el proceso como root dentro del contenedor.
USER node

EXPOSE 3000

CMD ["node", "src/server.js"]
