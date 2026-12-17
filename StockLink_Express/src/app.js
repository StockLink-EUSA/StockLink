// Configuración de Express: motor de vistas, middlewares y rutas.
const path = require('node:path');
const express = require('express');
const session = require('express-session');
const config = require('./config');
const csrf = require('./middlewares/csrf');
const imagenes = require('./utils/imagenes');
const { noEncontrado, gestorErrores } = require('./middlewares/errores');
const rutas = require('./routes');

module.exports = function crearApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('view engine', 'ejs');
  app.set('views', path.join(config.raiz, 'views'));
  if (config.cookieSegura) app.set('trust proxy', 1);

  app.use((req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'same-origin',
    });
    next();
  });

  app.use(express.static(path.join(config.raiz, 'public')));
  app.use(express.urlencoded({ extended: false }));
  // Nota: las sesiones se guardan en memoria, suficiente para desarrollo y el proyecto.
  app.use(session({
    name: 'stocklink.sid',
    secret: config.secretoSesion,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', secure: config.cookieSegura, maxAge: 8 * 60 * 60 * 1000 },
  }));
  // Los formularios de producto pueden llevar una imagen
  app.get('/robots.txt', (req, res) => {
    const base = process.env.BASE_URL || 'http://localhost:3000';
    res.type('text/plain').send(`User-agent: *\nDisallow:\nSitemap: ${base}/sitemap.xml\n`);
  });
  app.get('/sitemap.xml', (req, res) => {
    const base = process.env.BASE_URL || 'http://localhost:3000';
    const paginas = ['/']; // añade aquí tus páginas públicas, p. ej. '/contacto'

    const urls = paginas
      .map((ruta) => `  <url><loc>${base}${ruta}</loc></url>`)
      .join('\n');

    res.type('application/xml').send(
  `<?xml version="1.0" encoding="UTF-8"?>
  <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${urls}
  </urlset>`
    );
  });

  app.post(['/productos', '/productos/:id'], imagenes.recibir);
  app.use(csrf);

  app.use(rutas);
  app.use(noEncontrado);
  app.use(gestorErrores);

  return app;
};
