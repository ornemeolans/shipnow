/**
 * src/services/auth.service.js
 * Emite el JWT una vez validadas las credenciales (delegado a UserService).
 */

const jwt = require('jsonwebtoken');
const userService = require('./user.service');
const config = require('../config');

class AuthService {
  async login(email, password) {
    const user = await userService.validateCredentials(email, password);

    const token = jwt.sign(
      { sub: user._id, email: user.email, role: user.role },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );

    return { token, user };
  }
}

module.exports = new AuthService();
