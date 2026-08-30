/**
 * src/controllers/user.controller.js
 *
 * Única puerta de entrada HTTP para Usuarios.
 */

const userService = require('../services/user.service');

class UserController {
  async list(req, res, next) {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 20;

      const result = await userService.listUsers({ page, limit });
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }

  async getById(req, res, next) {
    try {
      const user = await userService.getUserById(req.params.id);
      res.status(200).json(user);
    } catch (err) {
      next(err);
    }
  }

  async create(req, res, next) {
    try {
      const user = await userService.createUser(req.body);
      res.status(201).json(user);
    } catch (err) {
      next(err);
    }
  }

  async update(req, res, next) {
    try {
      // req.user vendría seteado por un middleware de autenticación
      // (no incluido en este alcance) que decodifica el JWT.
      const user = await userService.updateUser(req.params.id, req.body, req.user);
      res.status(200).json(user);
    } catch (err) {
      next(err);
    }
  }

  async remove(req, res, next) {
    try {
      await userService.deleteUser(req.params.id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new UserController();
