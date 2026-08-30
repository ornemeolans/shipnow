/**
 * src/services/user.service.js
 * Lógica de negocio de Usuarios. No conoce Mongoose.
 */

const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/user.repository');
const { NotFoundError, ConflictError, ForbiddenError, UnauthorizedError, InvalidDataError } = require('../errors');
const { ROLES } = require('../utils/constants');
const logger = require('../logger');

const SALT_ROUNDS = 10;

class UserService {
  async listUsers({ page, limit } = {}) {
    return userRepository.findAll({ page, limit });
  }

  async getUserById(id) {
    const user = await userRepository.findById(id);
    if (!user) throw new NotFoundError('Usuario');
    return user;
  }

  async createUser(payload) {
    if (!payload.name || !payload.email || !payload.password) { throw new InvalidDataError('Nombre, email y contraseña son obligatorios'); }
    const existing = await userRepository.findByEmail(payload.email);
    if (existing) throw new ConflictError('Ya existe un usuario registrado con ese email');

    const hashedPassword = await bcrypt.hash(payload.password, SALT_ROUNDS);
    const user = await userRepository.create({
      ...payload,
      password: hashedPassword,
      role: payload.role || ROLES.USER,
    });

    logger.info('Usuario creado', { userId: user._id, email: user.email });
    return user;
  }

  async updateUser(id, updates, requester) {
    if (updates.role && (!requester || requester.role !== ROLES.ADMIN)) {
      throw new ForbiddenError('No tenés permisos para modificar el rol de un usuario');
    }
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, SALT_ROUNDS);
    }
    const updated = await userRepository.updateById(id, updates);
    if (!updated) throw new NotFoundError('Usuario');
    return updated;
  }

  async deleteUser(id) {
    const deleted = await userRepository.softDeleteById(id);
    if (!deleted) throw new NotFoundError('Usuario');
    logger.warn('Usuario eliminado (baja lógica)', { userId: id });
    return deleted;
  }

  async validateCredentials(email, plainPassword) {
    const user = await userRepository.findByEmailWithPassword(email);
    if (!user) throw new UnauthorizedError('Credenciales inválidas');

    const isValid = await bcrypt.compare(plainPassword, user.password);
    if (!isValid) throw new UnauthorizedError('Credenciales inválidas');

    delete user.password;
    return user;
  }
}

module.exports = new UserService();
