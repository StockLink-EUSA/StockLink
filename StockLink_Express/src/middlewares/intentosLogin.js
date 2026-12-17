// Controla los intentos fallidos de inicio de sesión.
const intentos = new Map();

const MAX_INTENTOS = 5;
const TIEMPO_CONTROL = 15 * 60 * 1000;
const TIEMPO_BLOQUEO = 15 * 60 * 1000;

module.exports = function intentosLogin(req, res, next) {

  const email = typeof req.body.email === 'string'
    ? req.body.email.trim().toLowerCase()
    : '';

  // Identificamos los intentos mediante IP y correo.
  const clave = `${req.ip}:${email}`;
  const ahora = Date.now();

  let registro = intentos.get(clave);

  // Comprobamos si el usuario sigue bloqueado.
  if (registro && registro.bloqueadoHasta > ahora) {
    const error = new Error(
      'Demasiados intentos. Espera 15 minutos antes de volver a intentarlo.'
    );

    error.status = 429;

    return next(error);
  }

  // Si ha pasado el periodo de control, reiniciamos el contador.
  if (!registro || ahora - registro.inicio > TIEMPO_CONTROL) {

    registro = {
      inicio: ahora,
      fallos: 0,
      bloqueadoHasta: 0
    };

    intentos.set(clave, registro);
  }

  // Comprobamos el resultado cuando termina la respuesta.
  res.on('finish', () => {

    if (res.statusCode === 401) {

      registro.fallos++;

      if (registro.fallos >= MAX_INTENTOS) {
        registro.bloqueadoHasta = Date.now() + TIEMPO_BLOQUEO;
      }

    } else if (res.statusCode >= 200 && res.statusCode < 400) {

      // Si el inicio de sesión funciona, reiniciamos el contador.
      intentos.delete(clave);
    }

  });

  next();
};