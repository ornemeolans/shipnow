const mongoose = require('mongoose');

class HealthController {
  async check(req, res) {
    const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
    res.status(200).json({
      status: 'ok',
      uptimeSeconds: Math.round(process.uptime()),
      db: dbStates[mongoose.connection.readyState] || 'unknown',
      timestamp: new Date().toISOString(),
    });
  }
}

module.exports = new HealthController();
