/**
 * src/controllers/product.controller.js
 *
 * Única puerta de entrada HTTP para Productos. Traduce request <-> service.
 * No conoce Mongoose ni tiene lógica de negocio: solo parsea input,
 * llama al Service, y arma la respuesta HTTP. Los errores se delegan
 * al middleware central via next(err).
 */

const productService = require('../services/product.service');

class ProductController {
  async list(req, res, next) {
    try {
      const page = Number(req.query.page) || 1;
      const limit = Number(req.query.limit) || 20;

      const result = await productService.listProducts({ page, limit });
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }

  async getById(req, res, next) {
    try {
      const product = await productService.getProductById(req.params.id);
      res.status(200).json(product);
    } catch (err) {
      next(err);
    }
  }

  async create(req, res, next) {
    try {
      const product = await productService.createProduct(req.body);
      res.status(201).json(product);
    } catch (err) {
      next(err);
    }
  }

  async update(req, res, next) {
    try {
      const product = await productService.updateProduct(req.params.id, req.body);
      res.status(200).json(product);
    } catch (err) {
      next(err);
    }
  }

  async remove(req, res, next) {
    try {
      await productService.deleteProduct(req.params.id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
}

module.exports = new ProductController();
