/**
 * src/utils/constants.js
 *
 * Valores inmutables del dominio. En vez de usar strings sueltos
 * ('admin', 'active', etc.) en cualquier parte del código, se importan
 * estos objetos y se referencian sus propiedades. Esto evita typos y
 * centraliza los valores válidos en un único lugar.
 */

const ROLES = Object.freeze({
  ADMIN: 'ADMIN',
  USER: 'USER',
});

const PRODUCT_STATUS = Object.freeze({
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  OUT_OF_STOCK: 'OUT_OF_STOCK',
  DISCONTINUED: 'DISCONTINUED',
});

const USER_STATUS = Object.freeze({
  ACTIVE: 'ACTIVE',
  SUSPENDED: 'SUSPENDED',
  DELETED: 'DELETED',
});

module.exports = {
  ROLES,
  PRODUCT_STATUS,
  USER_STATUS,
};
