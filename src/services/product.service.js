/**
 * src/services/product.service.js
 *
 * Lógica de negocio de Productos. No conoce Mongoose: solo habla con
 * productRepository. Acá van las validaciones de reglas de negocio,
 * cálculos y decisiones (no las de forma del request, esas van en el
 * Controller/middlewares de validación).
 */

const productRepository = require('../repositories/product.repository');
const AppError = require('../utils/AppError');
const { PRODUCT_STATUS } = require('../utils/constants');

class ProductService {
  async listProducts({ page, limit } = {}) {
    const result = await productRepository.findAll({ page, limit });
    return result;
  }

  async getProductById(id) {
    const product = await productRepository.findById(id);
    if (!product) {
      throw new AppError('Producto no encontrado', 404);
    }
    return product;
  }

  async createProduct(payload) {
    const existing = await productRepository.findBySku(payload.sku);
    if (existing) {
      throw new AppError(`Ya existe un producto con SKU "${payload.sku}"`, 409);
    }

    return productRepository.create({
      ...payload,
      status: payload.status || PRODUCT_STATUS.ACTIVE,
    });
  }

  async updateProduct(id, updates) {
    // Regla de negocio: si el stock llega a 0, el producto pasa a
    // OUT_OF_STOCK automáticamente, salvo que el caller fuerce otro status.
    if (updates.stock !== undefined && updates.stock <= 0 && !updates.status) {
      updates.status = PRODUCT_STATUS.OUT_OF_STOCK;
    }

    const updated = await productRepository.updateById(id, updates);
    if (!updated) {
      throw new AppError('Producto no encontrado', 404);
    }
    return updated;
  }

  async deleteProduct(id) {
    const deleted = await productRepository.deleteById(id);
    if (!deleted) {
      throw new AppError('Producto no encontrado', 404);
    }
    return deleted;
  }

  /**
   * Descuenta stock de forma segura (ej: al confirmarse una venta).
   */
  async reduceStock(id, quantity) {
    if (quantity <= 0) {
      throw new AppError('La cantidad a descontar debe ser mayor a 0', 400);
    }

    const updated = await productRepository.decrementStock(id, quantity);
    if (!updated) {
      throw new AppError('Stock insuficiente o producto inexistente', 409);
    }

    if (updated.stock === 0) {
      await productRepository.updateById(id, { status: PRODUCT_STATUS.OUT_OF_STOCK });
    }

    return updated;
  }
}

module.exports = new ProductService();
