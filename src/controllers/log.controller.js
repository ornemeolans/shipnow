/**
 * src/controllers/log.controller.js
 * Expone (solo a ADMIN) las últimas N líneas del log combinado, para
 * inspección rápida sin acceso directo al filesystem del servidor.
 */

const fs = require('fs');
const path = require('path');
const { InvalidDataError } = require('../errors');

const COMBINED_LOG_PATH = path.join(__dirname, '../../logs/combined.log');

class LogController {
  async recent(req, res, next) {
    try {
      const lines = Number(req.query.lines) || 50;
      if (!Number.isInteger(lines) || lines <= 0 || lines > 1000) {
        throw new InvalidDataError('El parámetro "lines" debe ser un entero entre 1 y 1000');
      }

      if (!fs.existsSync(COMBINED_LOG_PATH)) {
        return res.status(200).json({ entries: [] });
      }

      const content = fs.readFileSync(COMBINED_LOG_PATH, 'utf-8');
      const rawLines = content.split('\n').filter(Boolean).slice(-lines);
      const entries = rawLines.map((line) => {
        try {
          return JSON.parse(line);
        } catch {
          return { raw: line };
        }
      });

      res.status(200).json({ entries });
    } catch (err) { next(err); }
  }
}

module.exports = new LogController();
