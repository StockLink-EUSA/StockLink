// Sirve la imagen de un producto solo a quien puede ver ese producto.
const path = require('node:path');
const m = require('../models');
const imagenes = require('../utils/imagenes');

module.exports = function imagenProducto(req, res, next) {
  const producto = m.productos.buscar(req.params.id);
  if (!producto?.archivoImagen || !req.esMio(producto)) {
    const error = new Error('La imagen no existe.');
    error.status = 404;
    return next(error);
  }
  res.sendFile(path.join(imagenes.carpeta, producto.archivoImagen), { dotfiles: 'allow' });
};
