const crearModelo = require('./crearModelo');

module.exports = {
  usuarios: crearModelo('usuarios'),
  empresas: crearModelo('empresas'),
  almacenes: crearModelo('almacenes'),
  categorias: crearModelo('categorias'),
  productos: crearModelo('productos'),
  existenciasIniciales: crearModelo('existenciasIniciales'),
  movimientos: crearModelo('movimientos'),
};
