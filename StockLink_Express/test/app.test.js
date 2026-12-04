// Pruebas de extremo a extremo. Usan un archivo de datos temporal.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');

const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'stocklink-'));
process.env.DATA_FILE = path.join(carpeta, 'db.json');
const crearApp = require('../src/app');
const inventario = require('../src/models/inventario');
const modelos = require('../src/models');

let servidor, base;
before(() => new Promise((ok) => {
  servidor = crearApp().listen(0, () => { base = `http://localhost:${servidor.address().port}`; ok(); });
}));
after(() => { servidor.close(); fs.rmSync(carpeta, { recursive: true, force: true }); });

// Navegador mínimo: guarda la cookie y el token CSRF
function cliente() {
  let cookie = '';
  let token = '';
  async function pedir(ruta, datos) {
    const res = await fetch(base + ruta, {
      method: datos ? 'POST' : 'GET',
      redirect: 'manual',
      headers: { cookie },
      body: datos ? new URLSearchParams({ _csrf: token, ...datos }) : undefined,
    });
    cookie = res.headers.get('set-cookie')?.split(';')[0] ?? cookie;
    const html = await res.text();
    token = html.match(/name="_csrf" value="([a-f0-9]+)"/)?.[1] ?? token;
    return { estado: res.status, destino: res.headers.get('location'), html };
  }
  return {
    pedir,
    async entrar(email = 'admin@stocklink.es', password = 'stocklink123') {
      await pedir('/login');
      const r = await pedir('/login', { email, password });
      await pedir('/panel');
      return r;
    },
  };
}

test('sin sesión se redirige al login', async () => {
  const r = await cliente().pedir('/productos');
  assert.equal(r.destino, '/login');
});

test('contraseña incorrecta', async () => {
  assert.equal((await cliente().entrar('admin@stocklink.es', 'mala')).estado, 401);
});

test('todas las páginas y formularios de edición responden', async () => {
  const c = cliente();
  assert.equal((await c.entrar()).destino, '/panel');
  for (const ruta of ['/panel', '/empresas', '/almacenes', '/categorias', '/productos', '/movimientos',
    '/empresas?editar=1', '/almacenes?editar=1', '/categorias?editar=1', '/productos?editar=1',
    '/movimientos?editar=1', '/productos?q=raton&pagina=1', '/productos?estado=critico']) {
    assert.equal((await c.pedir(ruta)).estado, 200, ruta);
  }
  assert.match((await c.pedir('/productos?q=raton')).html, /Ratón de oficina/);
  assert.match((await c.pedir('/productos?pagina=2')).html, /de 13/);
  assert.equal((await c.pedir('/no-existe')).estado, 404);
});

test('un POST sin token CSRF se rechaza', async () => {
  const c = cliente();
  await c.entrar();
  assert.equal((await c.pedir('/categorias', { _csrf: 'x', nombre: 'Nueva' })).estado, 403);
});

test('crear, editar y eliminar una categoría', async () => {
  const c = cliente();
  await c.entrar();
  assert.equal((await c.pedir('/categorias', { nombre: 'Plantas de interior' })).estado, 302);
  const nueva = modelos.categorias.todos().at(-1);
  assert.equal(nueva.slug, 'plantas-de-interior');
  await c.pedir(`/categorias/${nueva.id}`, { nombre: 'Plantas', slug: 'plantas' });
  assert.equal(modelos.categorias.buscar(nueva.id).nombre, 'Plantas');
  await c.pedir(`/categorias/${nueva.id}/eliminar`, {});
  assert.equal(modelos.categorias.buscar(nueva.id), undefined);
});

test('los movimientos actualizan el stock y no permiten negativos', async () => {
  const c = cliente();
  await c.entrar();
  const antes = inventario.stockProducto(1);
  const mov = { tipo: 'salida', fecha: '2026-12-04', productoId: '1', almacenId: '5', cantidad: '5' };
  assert.equal((await c.pedir('/movimientos', mov)).estado, 302);
  assert.equal(inventario.stockProducto(1), antes - 5);
  assert.equal((await c.pedir('/movimientos', { ...mov, cantidad: '9999' })).estado, 422);
  assert.equal((await c.pedir('/movimientos', { ...mov, almacenId: '1' })).estado, 422);

  const traspaso = { tipo: 'traspaso', fecha: '2026-12-04', productoId: '10', almacenId: '1', destinoId: '2', cantidad: '10' };
  assert.equal((await c.pedir('/movimientos', traspaso)).estado, 302);
  assert.equal(inventario.calcularExistencias().get('10:2'), 10);
});

test('no se puede borrar un producto con stock', async () => {
  const c = cliente();
  await c.entrar();
  await c.pedir('/productos/1/eliminar', {});
  assert.ok(modelos.productos.buscar(1));
});

test('un usuario nuevo no ve ni modifica datos ajenos', async () => {
  const c = cliente();
  await c.pedir('/registro');
  const r = await c.pedir('/registro', {
    nombre: 'Otra', email: 'otra@ejemplo.es', empresa: 'Otra S.L.', contrasena: 'secreta123', confirmarContrasena: 'secreta123',
  });
  assert.equal(r.destino, '/panel');
  assert.doesNotMatch((await c.pedir('/productos')).html, /Rosas rojas/);
  assert.equal((await c.pedir('/productos?editar=1')).estado, 404);
  assert.equal((await c.pedir('/empresas/1/eliminar', {})).estado, 404);
  assert.equal((await c.pedir('/movimientos', { tipo: 'entrada', fecha: '2026-12-04', productoId: '1', almacenId: '5', cantidad: '1' })).estado, 422);
});
