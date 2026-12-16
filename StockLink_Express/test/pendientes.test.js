// Requisitos funcionales RF-05, RF-10, RF-16 y RF-18.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');

const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'stocklink-rf-'));
process.env.DATA_FILE = path.join(carpeta, 'db.json');
const crearApp = require('../src/app');
const m = require('../src/models');
const correo = require('../src/utils/correo');
const imagenes = require('../src/utils/imagenes');
const cliente = require('../test-ayuda/cliente').bind(null, () => base);

const correos = [];
correo.enviar = async (mensaje) => { correos.push(mensaje); };

let servidor, base;
before(() => new Promise((ok) => {
  servidor = crearApp().listen(0, () => { base = `http://localhost:${servidor.address().port}`; ok(); });
}));
after(() => { servidor.close(); fs.rmSync(carpeta, { recursive: true, force: true }); });

async function gerente() {
  const c = cliente();
  await c.entrar();
  return c;
}

test('RF-05: recuperar la contraseña con un enlace de un solo uso', async () => {
  const c = cliente();
  await c.pedir('/recuperar');
  const desconocido = await c.pedir('/recuperar', { email: 'nadie@stocklink.es' });
  assert.equal(correos.length, 0);
  const conocido = await c.pedir('/recuperar', { email: 'empleado@stocklink.es' });
  assert.equal(conocido.estado, desconocido.estado);
  assert.match(desconocido.html, /recibirás un enlace/);
  assert.equal(correos.length, 1);
  await c.pedir('/recuperar', { email: 'empleado@stocklink.es' });
  assert.equal(correos.length, 1, 'no se repite el correo en menos de un minuto');

  const ruta = correos[0].texto.match(/\/restablecer\/[a-f0-9]{64}/)[0];
  assert.doesNotMatch(JSON.stringify(m.usuarios.todos()), new RegExp(ruta.split('/').at(-1)));
  assert.equal((await c.pedir(ruta)).estado, 200);
  assert.equal((await c.pedir(ruta, { contrasena: 'nueva-clave-1', confirmarContrasena: 'otra' })).estado, 422);
  const nueva = { contrasena: 'nueva-clave-1', confirmarContrasena: 'nueva-clave-1' };
  assert.equal((await c.pedir(ruta, nueva)).destino, '/login');
  assert.equal((await c.pedir(ruta)).estado, 404);
  assert.equal((await cliente().entrar('empleado@stocklink.es', 'nueva-clave-1')).destino, '/panel');
});

test('RF-05: un enlace caducado no sirve', async () => {
  const c = cliente();
  await c.pedir('/recuperar');
  await c.pedir('/recuperar', { email: 'encargado@stocklink.es' });
  m.usuarios.todos().find((u) => u.email === 'encargado@stocklink.es').recuperacion.caduca = Date.now() - 1;
  assert.equal((await c.pedir(correos.at(-1).texto.match(/\/restablecer\/\w+/)[0])).estado, 404);
});

test('RF-10: una empresa inactiva no admite movimientos', async () => {
  const c = await gerente();
  const mov = { tipo: 'entrada', fecha: '2026-12-04', productoId: '1', almacenId: '5', cantidad: '1' };
  m.empresas.actualizar(5, { estado: 'inactiva' });
  const r = await c.pedir('/movimientos', mov);
  assert.equal(r.estado, 422);
  assert.match(r.html, /empresa está inactiva/);
  assert.equal((await c.pedir('/movimientos/1/eliminar', {})).estado, 403);
  m.empresas.actualizar(5, { estado: 'activa' });
  assert.equal((await c.pedir('/movimientos', mov)).estado, 302);
});

test('RF-18: el stock se ve desglosado por almacén', async () => {
  const c = await gerente();
  await c.pedir('/movimientos', { tipo: 'traspaso', fecha: '2026-12-04', productoId: '10', almacenId: '1', destinoId: '2', cantidad: '3' });
  const { html } = await c.pedir(`/productos?q=${m.productos.buscar(10).referencia}`);
  assert.match(html, /Central Sevilla: \d+/);
  assert.match(html, /Logística Norte: 3/);
});

test('RF-16: subir, ver, proteger y quitar la imagen de un producto', async () => {
  const c = await gerente();
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  const formulario = (archivo, extra = {}) => {
    const p = m.productos.buscar(1);
    const datos = new FormData();
    const campos = { nombre: p.nombre, referencia: p.referencia, empresaId: p.empresaId, categoriaId: p.categoriaId, precioCoste: p.precioCoste, stockMinimo: p.stockMinimo, ...extra };
    for (const [k, v] of Object.entries(campos)) datos.set(k, String(v));
    if (archivo) datos.set('imagenArchivo', new Blob([archivo]), 'foto.png');
    return datos;
  };

  await c.pedir('/productos');
  assert.equal((await c.pedir('/productos/1', formulario(Buffer.from('<svg onload=alert(1)>')))).estado, 422);
  const grande = await c.pedir('/productos/1', formulario(Buffer.concat([png, Buffer.alloc(3 * 1024 * 1024)])));
  assert.equal(grande.estado, 422);
  assert.match(grande.html, /2 MB/);

  assert.equal((await c.pedir('/productos/1', formulario(png))).estado, 302);
  const nombre = m.productos.buscar(1).archivoImagen;
  assert.ok(fs.existsSync(path.join(imagenes.carpeta, nombre)));
  assert.equal((await c.pedir('/productos/1/imagen')).estado, 200);
  assert.equal((await cliente().pedir('/productos/1/imagen')).destino, '/login');

  const otra = cliente();
  await otra.pedir('/registro');
  await otra.pedir('/registro', { nombre: 'Otra', email: 'otra@ejemplo.es', empresa: 'Otra S.L.', contrasena: 'secreta123', confirmarContrasena: 'secreta123' });
  assert.equal((await otra.pedir('/productos/1/imagen')).estado, 404);

  await c.pedir('/productos');
  assert.equal((await c.pedir('/productos/1', formulario(null, { quitarImagen: 'si' }))).estado, 302);
  assert.equal(m.productos.buscar(1).archivoImagen, '');
  assert.ok(!fs.existsSync(path.join(imagenes.carpeta, nombre)));
});
