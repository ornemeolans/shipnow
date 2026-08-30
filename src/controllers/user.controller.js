const userService = require('../services/user.service');
const documentService = require('../services/document.service');
const { DOCUMENT_OWNER_TYPES } = require('../utils/constants');

class UserController {
  async list(req, res, next) {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 20;
      res.status(200).json(await userService.listUsers({ page, limit }));
    } catch (err) { next(err); }
  }

  async getById(req, res, next) {
    try {
      res.status(200).json(await userService.getUserById(req.params.id));
    } catch (err) { next(err); }
  }

  async create(req, res, next) {
    try {
      res.status(201).json(await userService.createUser(req.body));
    } catch (err) { next(err); }
  }

  async update(req, res, next) {
    try {
      res.status(200).json(await userService.updateUser(req.params.id, req.body, req.user));
    } catch (err) { next(err); }
  }

  async remove(req, res, next) {
    try {
      await userService.deleteUser(req.params.id);
      res.status(204).send();
    } catch (err) { next(err); }
  }

  async uploadDocument(req, res, next) {
    try {
      const document = await documentService.saveUploadedFile({
        ownerType: DOCUMENT_OWNER_TYPES.USER,
        ownerId: req.params.id,
        type: req.body.type,
        file: req.file,
      });
      res.status(201).json(document);
    } catch (err) { next(err); }
  }
}

module.exports = new UserController();
