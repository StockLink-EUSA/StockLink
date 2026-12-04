// Punto de entrada: arranca el servidor HTTP.
const config = require('./src/config');
const crearApp = require('./src/app');

const app = crearApp();

app.listen(config.puerto, () => {
  console.log(`StockLink disponible en http://localhost:${config.puerto}`);
});
