function noEncontrado(req, res, next) {
  const error = new Error('La página que buscas no existe.');
  error.status = 404;
  next(error);
}

// Express reconoce el manejador de errores porque tiene 4 parámetros
function gestorErrores(error, req, res, next) {
  const estado = error.status || 500;
  if (estado >= 500) console.error(error);
  res.status(estado).render('pages/error', {
    estado,
    mensaje: estado >= 500 ? 'Ha ocurrido un error en el servidor.' : error.message,
  });
}

module.exports = { noEncontrado, gestorErrores };
