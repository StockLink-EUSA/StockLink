// Operaciones básicas (CRUD) comunes a todas las colecciones.
const store = require('../data/store');

module.exports = function crearModelo(coleccion) {
  const lista = () => store.cargar()[coleccion];

  return {
    todos: () => lista(),
    buscar: (id) => lista().find((r) => r.id === Number(id)),
    crear(valores) {
      const id = lista().reduce((max, r) => Math.max(max, r.id), 0) + 1;
      const registro = { ...valores, id };
      lista().push(registro);
      store.guardar();
      return registro;
    },
    actualizar(id, valores) {
      const registro = this.buscar(id);
      Object.assign(registro, valores, { id: registro.id });
      store.guardar();
      return registro;
    },
    eliminar(id) {
      const indice = lista().findIndex((r) => r.id === Number(id));
      if (indice !== -1) lista().splice(indice, 1);
      store.guardar();
    },
  };
};
