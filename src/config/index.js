/**
 * src/config/index.js
 *
 * Única puerta de entrada a las variables de entorno de la aplicación.
 * Ningún otro archivo debe leer `process.env` directamente: todos importan
 * el objeto `config` que exporta este módulo, ya validado.
 *
 * Si falta una variable crítica, lanzamos un error descriptivo y
 * NO dejamos que la app arranque (fail-fast).
 */

const dotenv = require('dotenv');

dotenv.config();

// Variables sin las cuales la aplicación no tiene sentido funcionando.
const REQUIRED_ENV_VARS = ['MONGODB_URI', 'JWT_SECRET'];

function validateEnv() {
  const missing = REQUIRED_ENV_VARS.filter((key) => {
    const value = process.env[key];
    return value === undefined || value === null || value.trim() === '';
  });

  if (missing.length > 0) {
    const message =
      `[config] Faltan variables de entorno criticas: ${missing.join(', ')}. ` +
      `Revisa tu archivo .env (podes basarte en .env.example) y volve a intentar.`;
    // Lanzamos un Error real (no console.error + continuar) para que el
    // arranque se corte de forma explícita y visible.
    throw new Error(message);
  }
}

validateEnv();

const config = Object.freeze({
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3000,
  mongodbUri: process.env.MONGODB_URI,
  jwt: Object.freeze({
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  }),
});

module.exports = config;
