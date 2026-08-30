/**
 * src/repositories/product.repository.js
 *
 * Único archivo que le habla directamente a Mongoose para Productos.
 * No hace de "pasamanos": aplica filtros/proyecciones por defecto
 * (ej: no devolver productos DISCONTINUED en el listado general) y
 * expone métodos con intención de negocio, no un CRUD genérico.
 *
 * Nunca contiene lógica de negocio (cálculos, permisos): eso vive en
 * el Service. Acá solo se busca y se guarda.
 */

const Product = require('../models/Product');
const { PRODUCT_STATUS } = require('../utils/constants');

const DEFAULT_PROJECTION = '-__v';

class ProductRepository {
  /**
   * Lista productos visibles (excluye descontinuados por defecto),
   * con paginación simple.
   */
  async findAll({ page = 1, limit = 20, includeDiscontinued = false } = {}) {
    const filter = includeDiscontinued
      ? {}
      : { status: { $ne: PRODUCT_STATUS.DISCONTINUED } };

    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Product.find(filter, DEFAULT_PROJECTION)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return { items, total, page, limit };
  }

  async findById(id) {
    return Product.findById(id, DEFAULT_PROJECTION).lean();
  }

  async findBySku(sku) {
    return Product.findOne({ sku: sku.toUpperCase() }, DEFAULT_PROJECTION).lean();
  }

  async create(productData) {
    const product = await Product.create(productData);
    return product.toObject();
  }

  async updateById(id, updates) {
    return Product.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    })
      .select(DEFAULT_PROJECTION)
      .lean();
  }

  async deleteById(id) {
    return Product.findByIdAndDelete(id).select(DEFAULT_PROJECTION).lean();
  }

  async decrementStock(id, quantity) {
    // atómico: evita condiciones de carrera en concurrencia
    return Product.findOneAndUpdate(
      { _id: id, stock: { $gte: quantity } },
      { $inc: { stock: -quantity } },
      { new: true }
    )
      .select(DEFAULT_PROJECTION)
      .lean();
  }
}

module.exports = new ProductRepository();
