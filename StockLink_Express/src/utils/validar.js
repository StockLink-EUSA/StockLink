// Lee y valida los campos de un formulario en el servidor.
module.exports = function validador(cuerpo = {}) {
  const errores = {};
  const valores = {};
  const leer = (campo) => (typeof cuerpo[campo] === 'string' ? cuerpo[campo].trim() : '');
  const error = (campo, mensaje) => { errores[campo] ??= mensaje; };

  return {
    errores,
    valores,
    error,
    valido: () => Object.keys(errores).length === 0,

    texto(campo, { obligatorio = false, max = 200, min = 0 } = {}) {
      const v = leer(campo);
      valores[campo] = v;
      if (obligatorio && !v) error(campo, 'Este campo es obligatorio.');
      else if (v.length > max) error(campo, `Máximo ${max} caracteres.`);
      else if (v && v.length < min) error(campo, `Mínimo ${min} caracteres.`);
      return v;
    },

    email(campo, opciones) {
      const v = this.texto(campo, opciones).toLowerCase();
      valores[campo] = v;
      if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) error(campo, 'Introduce un email válido.');
      return v;
    },

    numero(campo, { obligatorio = false, min = 0, max = 1e9, entero = false } = {}) {
      const v = leer(campo);
      if (!v) {
        valores[campo] = null;
        if (obligatorio) error(campo, 'Este campo es obligatorio.');
        return null;
      }
      const n = Number(v);
      valores[campo] = n;
      if (!Number.isFinite(n)) error(campo, 'Introduce un número.');
      else if (entero && !Number.isInteger(n)) error(campo, 'Debe ser un número entero.');
      else if (n < min) error(campo, `El valor mínimo es ${min}.`);
      else if (n > max) error(campo, `El valor máximo es ${max}.`);
      return n;
    },

    opcion(campo, permitidas, { obligatorio = false } = {}) {
      const v = leer(campo);
      valores[campo] = v;
      if (!v) {
        if (obligatorio) error(campo, 'Selecciona una opción.');
      } else if (!permitidas.includes(v)) error(campo, 'Opción no válida.');
      return v;
    },

    // Desplegable cuyo valor es el id de otro registro
    referencia(campo, modelo, { obligatorio = false, permitido = () => true } = {}) {
      const v = leer(campo);
      const encontrado = v ? modelo.buscar(v) : undefined;
      const registro = encontrado && permitido(encontrado) ? encontrado : undefined;
      valores[campo] = registro ? registro.id : null;
      if (!v && obligatorio) error(campo, 'Selecciona una opción.');
      else if (v && !registro) error(campo, 'Opción no válida.');
      return registro;
    },

    fecha(campo) {
      const v = leer(campo);
      valores[campo] = v;
      const d = new Date(`${v}T00:00:00Z`);
      if (!v) error(campo, 'Este campo es obligatorio.');
      else if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v) {
        error(campo, 'Fecha no válida.');
      }
      return v;
    },
  };
};
