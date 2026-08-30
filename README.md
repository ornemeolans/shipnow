# ShipNow API — Pre-entrega Módulo 1

Refactorización de la API base de ShipNow a una arquitectura por capas
(**Controller → Service → Repository**), con capa de configuración de
entorno validada y diccionario de constantes de dominio.

## Estructura del proyecto

```
src/
├── config/
│   └── index.js          # Lee y valida .env. Falla el arranque si falta algo crítico.
├── controllers/
│   ├── product.controller.js
│   └── user.controller.js
├── services/
│   ├── product.service.js
│   └── user.service.js
├── repositories/
│   ├── product.repository.js
│   └── user.repository.js
├── models/
│   ├── Product.js
│   └── User.js
├── routes/
│   ├── index.js
│   ├── product.routes.js
│   └── user.routes.js
├── middlewares/
│   └── errorHandler.js
├── utils/
│   ├── constants.js       # ROLES, PRODUCT_STATUS, USER_STATUS
│   └── AppError.js
├── app.js                 # Configura Express (sin levantar el server)
└── server.js              # Punto de entrada: conecta DB y levanta el server
```

**Flujo de dependencias:** `routes → controller → service → repository → model`.
El Controller nunca importa Mongoose; el Repository es el único lugar
que lo conoce.

## Paso a paso — puesta en marcha local

### 1. Requisitos previos
- Node.js 18 o superior instalado.
- Una instancia de MongoDB accesible: puede ser local o un cluster de
  [MongoDB Atlas](https://www.mongodb.com/atlas) (gratuito).

### 2. Instalar dependencias
```bash
npm install
```

### 3. Crear el archivo de variables de entorno
El repo NO incluye `.env` (está en `.gitignore`). Copiá el ejemplo:
```bash
cp .env.example .env
```

Editá `.env` y completá los valores reales:
```
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/shipnow
JWT_SECRET=una_clave_larga_y_aleatoria
JWT_EXPIRES_IN=1d
```

**Si usás MongoDB Atlas:**
1. Entrá a tu cluster en Atlas → botón "Connect" → "Drivers".
2. Copiá el connection string, tiene esta forma:
   `mongodb+srv://<usuario>:<password>@cluster0.xxxxx.mongodb.net/shipnow`
3. Reemplazá `<usuario>` y `<password>` por tus credenciales de base
   de datos (no las de tu cuenta de Atlas), y pegalo como valor de
   `MONGODB_URI` en tu `.env`.
4. En Atlas → "Network Access", agregá tu IP (o `0.0.0.0/0` solo para
   desarrollo) para que se pueda conectar desde tu máquina.

**Si usás MongoDB local:**
1. Instalá MongoDB Community Server y corré el servicio (`mongod`).
2. `MONGODB_URI=mongodb://localhost:27017/shipnow` alcanza; el nombre
   de la base (`shipnow`) se crea solo al primer insert.

### 4. Levantar el servidor
```bash
npm run dev     # con nodemon, recarga en caliente
# o
npm start       # sin recarga
```

Si falta `MONGODB_URI` o `JWT_SECRET`, vas a ver algo así y el proceso
corta antes de intentar levantar Express:
```
Error: [config] Faltan variables de entorno criticas: MONGODB_URI, JWT_SECRET. ...
```

Si todo está bien configurado y Mongo es alcanzable, vas a ver:
```
[db] Conectado a MongoDB
[server] ShipNow API corriendo en el puerto 3000 (development)
```

### 5. Probar que funciona
```bash
curl http://localhost:3000/health
# {"status":"ok"}

curl http://localhost:3000/api/products
# {"items":[],"total":0,"page":1,"limit":20}
```

## Endpoints disponibles

**Productos** (`/api/products`)
| Método | Path         | Descripción           |
|--------|--------------|------------------------|
| GET    | `/`          | Lista paginada         |
| GET    | `/:id`       | Detalle                |
| POST   | `/`          | Crear                  |
| PATCH  | `/:id`       | Actualizar             |
| DELETE | `/:id`       | Eliminar               |

**Usuarios** (`/api/users`)
| Método | Path         | Descripción                    |
|--------|--------------|----------------------------------|
| GET    | `/`          | Lista paginada (sin eliminados) |
| GET    | `/:id`       | Detalle                          |
| POST   | `/`          | Crear (hashea el password)       |
| PATCH  | `/:id`       | Actualizar                       |
| DELETE | `/:id`       | Baja lógica (status = DELETED)   |

## Notas sobre las decisiones tomadas

- **Roles y estados como constantes** (`src/utils/constants.js`): se
  usan `ROLES.ADMIN` / `ROLES.USER`, `PRODUCT_STATUS.*`,
  `USER_STATUS.*` en vez de strings sueltos, y los mismos objetos se
  reusan como `enum` en los schemas de Mongoose.
- **Repository sin "pasamanos"**: cada repository aplica filtros por
  defecto (ej. excluir productos `DISCONTINUED` o usuarios `DELETED`
  de los listados) y proyecciones (ej. nunca devolver el `password`
  salvo en el flujo de login explícito). No son un simple
  `return Model.find()`.
- **Lógica de negocio solo en el Service**: ejemplos concretos en este
  repo — `ProductService` cambia el status a `OUT_OF_STOCK` cuando el
  stock llega a 0; `UserService` valida que solo un `ADMIN` pueda
  cambiar el rol de otro usuario, e hashea el password con bcrypt.
- **Manejo de errores centralizado**: los Services lanzan `AppError`
  (con `statusCode`), los Controllers hacen `next(err)`, y
  `errorHandler.js` traduce eso —junto con errores de validación de
  Mongoose y duplicados de índice único— a respuestas HTTP consistentes.
- **`config/index.js` se importa primero en `server.js`**: así, si
  falta una variable crítica, el proceso corta ahí mismo, antes de
  intentar tocar la base de datos o levantar Express.

## Pendiente / fuera de alcance de esta pre-entrega
- Middleware de autenticación (decodificar JWT y setear `req.user`) —
  el Controller de Usuarios ya está preparado para recibirlo
  (`req.user` se usa en `update`), pero no se implementó el middleware
  en sí.
- Validación de forma del request (ej. con `express-validator` o
  `zod`) — por ahora la validación de datos recae en los schemas de
  Mongoose.
