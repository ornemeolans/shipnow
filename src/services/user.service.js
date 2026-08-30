/**
 * src/services/user.service.js
 *
 * Lógica de negocio de Usuarios: hashing de password, validación de
 * permisos, reglas de unicidad de email, etc. No conoce Mongoose.
 */

const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/user.repository');
const AppError = require('../utils/AppError');
const { ROLES } = require('../utils/constants');

const SALT_ROUNDS = 10;

class UserService {
  async listUsers({ page, limit } = {}) {
    return userRepository.findAll({ page, limit });
  }

  async getUserById(id) {
    const user = await userRepository.findById(id);
    if (!user) {
      throw new AppError('Usuario no encontrado', 404);
    }
    return user;
  }

  async createUser(payload) {
    const existing = await userRepository.findByEmail(payload.email);
    if (existing) {
      throw new AppError('Ya existe un usuario registrado con ese email', 409);
    }

    const hashedPassword = await bcrypt.hash(payload.password, SALT_ROUNDS);

    return userRepository.create({
      ...payload,
      password: hashedPassword,
      role: payload.role || ROLES.USER,
    });
  }

  async updateUser(id, updates, requester) {
    // Regla de negocio: solo un ADMIN puede cambiar el rol de otro usuario.
    if (updates.role && (!requester || requester.role !== ROLES.ADMIN)) {
      throw new AppError('No tenes permisos para modificar el rol de un usuario', 403);
    }

    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, SALT_ROUNDS);
    }

    const updated = await userRepository.updateById(id, updates);
    if (!updated) {
      throw new AppError('Usuario no encontrado', 404);
    }
    return updated;
  }

  async deleteUser(id) {
    const deleted = await userRepository.softDeleteById(id);
    if (!deleted) {
      throw new AppError('Usuario no encontrado', 404);
    }
    return deleted;
  }

  async validateCredentials(email, plainPassword) {
    const user = await userRepository.findByEmailWithPassword(email);
    if (!user) {
      throw new AppError('Credenciales inválidas', 401);
    }

    const isValid = await bcrypt.compare(plainPassword, user.password);
    if (!isValid) {
      throw new AppError('Credenciales inválidas', 401);
    }

    delete user.password;
    return user;
  }
}

module.exports = new UserService();
