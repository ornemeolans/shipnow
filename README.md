# ShipNow API — Entrega Final

API backend de ShipNow: gestión de **Usuarios** y **Envíos** con tracking,
carga de documentos/comprobantes, datos simulados (mocks), logging
centralizado, documentación interactiva y lista para correr en Docker.

> **Nota sobre el dominio:** esta entrega reemplaza la entidad "Productos"
> del Módulo 1 por **Envíos (Shipments)** con tracking — coherente con que
> ShipNow es una empresa de logística. Usuarios se mantiene igual.

## Tecnologías

- **Node.js + Express** — servidor HTTP
- **MongoDB + Mongoose** — persistencia
- **JWT (jsonwebtoken)** — autenticación
- **bcryptjs** — hashing de contraseñas
- **Multer** — carga de archivos (documentos y comprobantes)
- **Winston** — logging centralizado
- **swagger-ui-express** — documentación interactiva (OpenAPI 3.0)
- **Mocha + Chai + Supertest** — testing funcional
- **@faker-js/faker** — generación de datos simulados (mocks)
- **Docker + Docker Compose** — contenedorización

## Arquitectura

```
src/
├── config/         # Lee y valida .env (falla el arranque si falta algo crítico)
├── errors/         # Diccionario de errores personalizados (AppError + subclases)
├── logger/         # Logger centralizado con Winston
├── models/         # Schemas de Mongoose — único lugar (junto a repositories) que conoce Mongo
├── repositories/    # Único lugar que ejecuta queries de Mongoose
├── services/        # Lógica de negocio (transiciones de estado, permisos, hashing)
├── controllers/      # Única puerta de entrada HTTP
├── routes/          # Mínimas: solo conectan path + método con el controller
├── middlewares/      # auth (JWT), upload (Multer), errorHandler (global)
├── mocks/           # Generador de datos simulados
├── docs/            # Especificación OpenAPI (Swagger)
├── app.js           # Configura Express (sin levantar el servidor)
└── server.js        # Punto de entrada: conecta DB y levanta el servidor
tests/               # Mocha + Chai + Supertest
uploads/             # Archivos subidos (saneada, no se sube al repo)
logs/                # Logs de Winston (no se suben al repo)
```

**Flujo de dependencias:** `routes → controller → service → repository → model`.
El Controller nunca importa Mongoose; el Repository es el único lugar que
lo conoce. La lógica de negocio (reglas de transición de estado de un
envío, permisos de rol, hashing) vive exclusivamente en los Services.

## Variables de entorno

Copiá `.env.example` a `.env` y completá:

| Variable | Obligatoria | Descripción |
|---|---|---|
| `PORT` | No (default 3000) | Puerto HTTP |
| `NODE_ENV` | No (default development) | `development` \| `production` \| `test` |
| `MONGODB_URI` | **Sí** | Conexión a MongoDB. Sin esto la app no arranca. |
| `MONGODB_URI_TEST` | No (usa `MONGODB_URI` si falta) | Base **separada** para correr `npm test`, se limpia automáticamente entre tests. |
| `JWT_SECRET` | **Sí** | Secreto para firmar JWT. Sin esto la app no arranca. |
| `JWT_EXPIRES_IN` | No (default 1d) | Expiración del token |
| `MAX_FILE_SIZE_BYTES` | No (default 5MB) | Límite de tamaño en uploads |

## Instalación y ejecución local

```bash
npm install
cp .env.example .env
# completá MONGODB_URI y JWT_SECRET en .env (ver paso a paso más abajo)
npm run dev      # con recarga en caliente (nodemon)
# o
npm start        # sin recarga
```

## Correr con Docker

```bash
docker-compose up --build
```

Esto levanta dos servicios:
- **mongo**: MongoDB 7, con un `healthcheck` — la API **no arranca** hasta
  que Mongo responda correctamente (`depends_on: condition: service_healthy`).
- **api**: la imagen de ShipNow, construida con un **Dockerfile multi-stage**
  (una etapa instala dependencias, la otra arma la imagen final liviana y
  corre como usuario `node` sin privilegios de root).

`uploads/` y `logs/` se montan como volúmenes: los archivos y logs generados
persisten en tu máquina aunque reconstruyas o reinicies el contenedor.

Variables usadas por `docker-compose.yml` (opcional, sino usa defaults):
```bash
JWT_SECRET=tu_secreto_real docker-compose up --build
```

Para parar todo: `docker-compose down` (agregá `-v` si además querés borrar
los datos de Mongo del volumen).

## Correr los tests

```bash
npm test
```

- Usa **Mocha** (runner) + **Chai** (aserciones) + **Supertest** (requests
  HTTP reales contra `app.js`, sin necesidad de un servidor en un puerto real).
- Corre contra `MONGODB_URI_TEST` (una base **separada** de la real), y
  limpia todas las colecciones después de **cada** test (`afterEach` en
  `tests/rootHooks.js`) para garantizar aislamiento entre pruebas.
- Cubre: health check, CRUD de usuarios (éxito y error), flujo completo de
  un envío (creación → tracking PENDING → IN_TRANSIT → DELIVERED, y el
  rechazo de una transición inválida), mocks (con y sin permisos), Swagger,
  y carga de archivos (sin archivo, tipo inválido, y caso exitoso).

**Importante:** necesitás una instancia de MongoDB real y alcanzable en
`MONGODB_URI_TEST` para correr los tests (Atlas, local, o el `mongo` de
`docker-compose.yml`). No usan una base en memoria.

## Documentación interactiva (Swagger)

Con el servidor corriendo:
- **UI interactiva**: `http://localhost:3000/api/docs`
- **Especificación cruda (JSON)**: `http://localhost:3000/api/docs.json`

Documenta usuarios, envíos (CRUD + tracking), mocks, logs, health check y
carga de archivos, con schemas de `Usuario`, `Envio`, `Documento` y `Error`.
Los endpoints protegidos (🔒) se prueban desde la UI usando el botón
**Authorize** con un JWT obtenido en `POST /api/auth/login`.

## Endpoints principales

| Método | Path | Auth | Descripción |
|---|---|---|---|
| GET | `/health` | No | Health check (status, uptime, conexión a DB) |
| POST | `/api/auth/login` | No | Login, devuelve JWT |
| GET / POST | `/api/users` | No (GET) / No (POST) | Listar / registrar usuarios |
| GET | `/api/users/:id` | No | Detalle de usuario |
| PATCH / DELETE | `/api/users/:id` | Sí | Actualizar / baja lógica |
| POST | `/api/users/:id/documents` | Sí | Sube documento (Multer) |
| GET / POST | `/api/shipments` | No (GET) / Sí (POST) | Listar / crear envíos |
| GET | `/api/shipments/:id` | No | Detalle de envío |
| PATCH | `/api/shipments/:id` | Sí | Actualizar datos generales |
| PATCH | `/api/shipments/:id/tracking` | Sí | Cambiar estado (valida transición) |
| POST | `/api/shipments/:id/proof` | Sí | Sube comprobante de entrega |
| DELETE | `/api/shipments/:id` | Sí | Eliminar envío |
| POST | `/api/mocks/users` \| `/api/mocks/shipments` | Sí (ADMIN) | Generar datos simulados |
| GET | `/api/logs/recent` | Sí (ADMIN) | Últimas N líneas del log |

Referencia completa con schemas y ejemplos: ver Swagger (`/api/docs`).

## Manejo de errores

Middleware global (`src/middlewares/errorHandler.js`) que traduce **todo**
a una respuesta JSON consistente `{ error, errorCode }`:
- Errores de negocio (`src/errors/`): `NotFoundError` (404), `InvalidStateError`
  (409, transición de tracking inválida), `ConflictError` (409, ej. email
  duplicado), `InvalidDataError` (400), `FileRequiredError` /
  `InvalidFileTypeError` (400, uploads), `InvalidMockQuantityError` (400),
  `UnauthorizedError` (401), `ForbiddenError` (403).
- Errores de Multer (ej. archivo demasiado grande → 413).
- Errores de validación de Mongoose (400) y de índice único duplicado (409).
- Cualquier error no controlado → 500, sin exponer detalles internos
  (el `detail` del mensaje real solo se agrega si `NODE_ENV=development`).

Todo error se registra con **Winston** (nunca `console.log`/`console.error`
directo).

## Logging

Logger centralizado en `src/logger/index.js`:
- `logs/error.log`: solo eventos de nivel `error`.
- `logs/combined.log`: toda la actividad (`info`, `warn`, `error`), en
  formato **JSON** (facilita búsqueda/análisis automatizado).
- **Consola**: solo fuera de `production` (en producción, la plataforma de
  hosting gestiona `stdout` directamente).
- Los archivos de log **no se suben al repo** (`.gitignore`); en Docker se
  persisten vía volumen (`./logs:/app/logs`).
- `GET /api/logs/recent?lines=N` (solo ADMIN) expone las últimas N líneas
  sin necesitar acceso directo al filesystem del servidor.

## Carga de archivos (Multer)

- Documentos de usuario: `POST /api/users/:id/documents`
- Comprobante de entrega de un envío: `POST /api/shipments/:id/proof`
  (regla de negocio: solo se puede adjuntar si el envío está `IN_TRANSIT`
  o `DELIVERED`)
- Validaciones: tipo de archivo permitido (`image/jpeg`, `image/png`,
  `application/pdf`; ver `ALLOWED_MIME_TYPES` en `utils/constants.js`),
  límite de tamaño (`MAX_FILE_SIZE_BYTES`), y `FileRequiredError` si no se
  adjunta nada.
- Los metadatos (nombre, tipo, tamaño, path) se guardan en Mongo
  (`models/Document.js`) vía `document.service.js` — Multer solo se
  encarga del transporte/guardado físico del archivo.
- La carpeta `uploads/` queda saneada en el repo (solo tiene `.gitkeep`);
  los archivos reales se generan en runtime y no se suben (`.gitignore`).

## Mocks

`POST /api/mocks/users?count=N` y `POST /api/mocks/shipments?count=N`
(solo ADMIN autenticado) generan datos simulados con `@faker-js/faker`,
usando siempre las constantes del proyecto (`ROLES`, `USER_STATUS`,
`SHIPMENT_STATUS`) — nunca strings sueltos. `N` debe ser un entero entre
1 y 100 (`InvalidMockQuantityError` en caso contrario).

## Performance y producción

- Variables de entorno centralizadas y validadas al arranque (`config/`).
- `.env.example` con todas las variables documentadas.
- Health check en `/health` (usado también por el `healthcheck` de Docker).
- Límite de tamaño en archivos subidos.
- Endpoints internos (`mocks`, `logs`) protegidos con auth + rol `ADMIN`.
- `NODE_ENV=production` deshabilita el detalle de errores en las respuestas.
- Paginación (`page`/`limit`) en los listados de usuarios y envíos, para
  evitar respuestas descontroladamente grandes.

---

## Paso a paso — configurar MongoDB (si todavía no lo tenés)

### Opción A: MongoDB Atlas (recomendado, no instalás nada)

1. Cuenta gratuita en https://www.mongodb.com/cloud/atlas/register
2. Crear un cluster **M0 Free** (cualquier proveedor/región cercana).
3. En **Database Access**, Atlas puede crear el usuario automáticamente
   (o creálo vos: usuario + password, rol "Read and write to any database").
4. En **Network Access**, habilitá tu IP actual (o `0.0.0.0/0` en desarrollo).
5. **Connect → Drivers → Node.js**, copiá el string y armá tu URI:
   ```
   mongodb+srv://usuario:password@cluster0.xxxxx.mongodb.net/shipnow?retryWrites=true&w=majority
   ```
6. Pegalo en `MONGODB_URI`. Para los tests, te recomiendo crear un
   **segundo cluster o base** (ej. `shipnow_test`) y usar esa URI en
   `MONGODB_URI_TEST`, para no mezclar datos de prueba con los reales.

### Opción B: Local con Docker (más simple si ya vas a usar `docker-compose up`)

No hace falta instalar nada aparte: `docker-compose.yml` ya incluye un
servicio `mongo`. Corriendo `docker-compose up`, la API se conecta
automáticamente a `mongodb://mongo:27017/shipnow` — no necesitás tocar
`MONGODB_URI` para ese flujo.

Si además querés correr los **tests localmente** (no dentro de Docker)
contra ese mismo Mongo, en tu `.env` local podés usar:
```
MONGODB_URI_TEST=mongodb://localhost:27017/shipnow_test
```
(el puerto 27017 del contenedor `mongo` está expuesto al host).

---

## Paso a paso — instalar y usar Docker (si todavía no lo tenés)

1. Descargá **Docker Desktop**: https://www.docker.com/products/docker-desktop/
   (Windows/Mac) o Docker Engine si usás Linux.
2. Instalalo y abrilo — en Windows/Mac se ejecuta como una app en segundo
   plano; esperá a que el ícono de Docker en la barra de tareas indique
   que está "corriendo" (puede tardar 1-2 min la primera vez).
3. Verificá la instalación en una terminal:
   ```bash
   docker --version
   docker compose version
   ```
4. Desde la carpeta del proyecto:
   ```bash
   docker-compose up --build
   ```
   La primera vez descarga las imágenes base (`node:20-alpine`, `mongo:7`)
   y construye tu imagen — puede tardar varios minutos. Las siguientes
   veces es mucho más rápido gracias al caché de capas.
5. Confirmá que arrancó bien: deberías ver en la consola algo como
   `ShipNow API corriendo en el puerto 3000` después de que Mongo pase
   su healthcheck. Probá en el navegador: `http://localhost:3000/health`.
6. Para parar: `Ctrl + C`, y opcionalmente `docker-compose down`.

---

## Paso a paso — subir el repo a GitHub

1. En la carpeta del proyecto (con `.gitignore` ya armado):
   ```bash
   git init
   git add .
   git commit -m "Entrega final ShipNow"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/shipnow.git
   git push -u origin main
   ```
2. Verificá en GitHub que **no** se hayan subido: `node_modules/`, `.env`,
   `logs/*.log`, `uploads/*` (más allá de `.gitkeep`), ni `coverage/`.
   Si alguno de estos aparece en el repo, avisame antes de seguir —
   sobre todo si es `.env`, porque expondría credenciales reales.

## Pendiente / fuera de alcance de esta entrega

- Rate limiting explícito por IP/usuario (no incluido; se podría agregar
  con `express-rate-limit` si el trabajo lo pide).
- Rotación de archivos de log por tamaño/fecha (Winston ya centraliza el
  logging; agregar rotación sería sumar `winston-daily-rotate-file` como
  transport adicional).
- Refresh tokens (el JWT actual expira según `JWT_EXPIRES_IN` sin mecanismo
  de renovación).
