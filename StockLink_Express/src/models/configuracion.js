const store = require('../data/store');

module.exports = {
  leer: () => store.cargar().configuracion,
  guardar(cambios) {
    Object.assign(store.cargar().configuracion, cambios);
    store.guardar();
  },
};
