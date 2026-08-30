/**
 * src/repositories/user.repository.js
 * Único archivo que le habla directamente a Mongoose para Usuarios.
 */

const User = require('../models/User');
const { USER_STATUS } = require('../utils/constants');

const DEFAULT_PROJECTION = '-__v -password';

class UserRepository {
  async findAll({ page = 1, limit = 20 } = {}) {
    const filter = { status: { $ne: USER_STATUS.DELETED } };
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      User.find(filter, DEFAULT_PROJECTION).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(filter),
    ]);
    return { items, total, page, limit };
  }

  async findById(id) {
    return User.findById(id, DEFAULT_PROJECTION).lean();
  }

  async findByEmail(email) {
    return User.findOne({ email: email.toLowerCase() }, DEFAULT_PROJECTION).lean();
  }

  async findByEmailWithPassword(email) {
    return User.findOne({ email: email.toLowerCase() }).select('+password').lean();
  }

  async create(userData) {
    const user = await User.create(userData);
    const obj = user.toObject();
    delete obj.password;
    return obj;
  }

  async updateById(id, updates) {
    return User.findByIdAndUpdate(id, updates, { new: true, runValidators: true })
      .select(DEFAULT_PROJECTION)
      .lean();
  }

  async softDeleteById(id) {
    return User.findByIdAndUpdate(id, { status: USER_STATUS.DELETED }, { new: true })
      .select(DEFAULT_PROJECTION)
      .lean();
  }

  async exists(id) {
    const found = await User.exists({ _id: id });
    return Boolean(found);
  }
}

module.exports = new UserRepository();
