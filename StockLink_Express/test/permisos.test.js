// Comprueba la matriz de permisos (Sprint 4 · 2.1) con un usuario de cada rol.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');

const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'stocklink-roles-'));
process.env.DATA_FILE = path.join(carpeta, 'db.json');
const crearApp = require('../src/app');
const m = require('../src/models');
const migrar = require('../src/data/migrar');
const cliente = require('../test-ayuda/cliente');

let servidor, base;
before(() => new Promise((ok) => {
  servidor = crearApp().listen(0, () => { base = `http://localhost:${servidor.address().port}`; ok(); });
}));
after(() => { servidor.close(); fs.rmSync(carpeta, { recursive: true, force: true }); });

async function como(rol) {
  const c = cliente(() => base);
  const r = await c.entrar(`${rol}@stocklink.es`);
  assert.equal(r.destino, '/panel', rol);
  return c;
}
const estado = async (c, ruta, datos) => (await c.pedir(ruta, datos)).estado;
const entrada = { tipo: 'entrada', fecha: '2026-12-04', productoId: '1', almacenId: '5', cantidad: '1' };

test('cada rol entra solo en sus secciones', async () => {
  const secciones = ['usuarios', 'configuracion', 'empresas', 'almacenes', 'categorias', 'productos', 'movimientos', 'perfil'];
  const permitidas = {
    admin: ['usuarios', 'configuracion', 'empresas', 'perfil'],
    gerente: ['usuarios', 'empresas', 'almacenes', 'categorias', 'productos', 'movimientos', 'perfil'],
    encargado: ['almacenes', 'categorias', 'productos', 'movimientos', 'perfil'],
    empleado: ['productos', 'movimientos', 'perfil'],
  };
  for (const [rol, suyas] of Object.entries(permitidas)) {
    const c = await como(rol);
    for (const s of secciones) {
      assert.equal(await estado(c, `/${s}`), suyas.includes(s) ? 200 : 403, `${rol} /${s}`);
    }
  }
});

test('el administrador no accede al inventario', async () => {
  const c = await como('admin');
  assert.equal((await c.pedir('/panel')).destino, '/usuarios');
  await c.pedir('/usuarios');
  assert.equal(await estado(c, '/movimientos', entrada), 403);
});

test('el empleado consulta y registra, pero no modifica', async () => {
  const c = await como('empleado');
  const productos = (await c.pedir('/productos')).html;
  assert.match(productos, /Rosas rojas/);
  assert.doesNotMatch(productos, /Ratón de oficina|Precio coste|Nuevo producto|>Eliminar</);
  assert.doesNotMatch((await c.pedir('/panel')).html, /Valor en stock|Capacidad por almacén/);
  assert.equal(await estado(c, '/productos?editar=1'), 403);
  assert.equal(await estado(c, '/productos', { nombre: 'X' }), 403);
  assert.equal(await estado(c, '/productos/1', { nombre: 'X' }), 403);
  assert.equal(await estado(c, '/productos/1/eliminar', {}), 403);

  assert.doesNotMatch((await c.pedir('/movimientos')).html, /CLI-0447/);
  assert.equal(await estado(c, '/movimientos', { ...entrada, documento: 'EMP-1' }), 302);
  assert.match((await c.pedir('/movimientos')).html, /Emilio Empleado/);
  const propio = m.movimientos.todos().at(-1);
  assert.equal(await estado(c, `/movimientos/${propio.id}/eliminar`, {}), 403);
  assert.equal(await estado(c, '/movimientos', { ...entrada, tipo: 'traspaso', destinoId: '1' }), 422);
  assert.equal(await estado(c, '/movimientos', { ...entrada, productoId: '10', almacenId: '1' }), 422);
});

test('el encargado trabaja solo con sus almacenes', async () => {
  const c = await como('encargado');
  assert.equal(await estado(c, '/almacenes?editar=5'), 200);
  assert.equal(await estado(c, '/almacenes?editar=1'), 404);
  assert.equal(await estado(c, '/almacenes', { nombre: 'Nuevo' }), 403);
  assert.equal(await estado(c, '/almacenes/5/eliminar', {}), 403);
  assert.equal(await estado(c, '/productos?editar=1'), 200);
  assert.equal(await estado(c, '/productos?editar=10'), 404);
  assert.equal(await estado(c, '/categorias', { nombre: 'Plantas', empresaId: '5' }), 302);
  assert.equal(await estado(c, '/categorias', { nombre: 'Ajena', empresaId: '1' }), 422);
  assert.equal(await estado(c, '/movimientos', entrada), 302);
  assert.equal(await estado(c, `/movimientos/${m.movimientos.todos().at(-1).id}/eliminar`, {}), 302);
});

test('las categorías son propias de cada empresa', async () => {
  const c = await como('gerente');
  const producto = { nombre: 'Cruzado', referencia: 'X-1', empresaId: '1', categoriaId: String(m.productos.buscar(1).categoriaId), precioCoste: '1', stockMinimo: '1' };
  assert.equal(await estado(c, '/productos', producto), 422);

  const otra = cliente(() => base);
  await otra.pedir('/registro');
  await otra.pedir('/registro', { nombre: 'Otra', email: 'otra@ejemplo.es', empresa: 'Otra S.L.', contrasena: 'secreta123', confirmarContrasena: 'secreta123' });
  assert.doesNotMatch((await otra.pedir('/categorias')).html, /Flor cortada/);
  assert.equal(await estado(otra, '/categorias?editar=1'), 404);
  assert.equal(await estado(otra, '/categorias/1/eliminar', {}), 404);
});

test('el gerente gestiona su equipo y desactivar corta el acceso', async () => {
  const c = await como('gerente');
  const nuevo = { nombre: 'Nuria', email: 'nuria@stocklink.es', rol: 'empleado', estado: 'activo', contrasena: 'secreta123', almacenIds: '5' };
  assert.equal(await estado(c, '/usuarios', { ...nuevo, rol: 'gerente' }), 422);
  assert.equal(await estado(c, '/usuarios', { ...nuevo, almacenIds: '999' }), 422);
  assert.equal(await estado(c, '/usuarios', nuevo), 302);
  const creada = m.usuarios.todos().at(-1);
  assert.deepEqual([creada.rol, creada.gerenteId, creada.almacenIds], ['empleado', 2, [5]]);
  assert.equal(await estado(c, '/usuarios?editar=1'), 404);
  assert.doesNotMatch((await c.pedir(`/usuarios?editar=${creada.id}`)).html, /\$2[aby]\$/);

  const ella = cliente(() => base);
  assert.equal((await ella.entrar('nuria@stocklink.es', 'secreta123')).destino, '/panel');
  const { contrasena, ...cambios } = nuevo;
  assert.equal(await estado(c, `/usuarios/${creada.id}`, { ...cambios, estado: 'inactivo' }), 302);
  assert.equal((await ella.pedir('/productos')).destino, '/login');
  assert.equal((await cliente(() => base).entrar('nuria@stocklink.es', 'secreta123')).estado, 401);
});

test('el administrador crea gerentes y empresas, y puede cerrar el registro', async () => {
  const c = await como('admin');
  await c.pedir('/usuarios');
  assert.equal(await estado(c, '/usuarios', { nombre: 'Gus', email: 'gus@stocklink.es', rol: 'gerente', estado: 'activo', contrasena: 'secreta123' }), 302);
  const gus = m.usuarios.todos().at(-1);
  assert.equal(await estado(c, '/empresas', { usuarioId: String(gus.id), razonSocial: 'Gus S.L.', cif: 'B99999999', email: 'g@g.es', estado: 'activa' }), 302);
  assert.equal(m.empresas.todos().at(-1).usuarioId, gus.id);

  assert.equal(await estado(c, '/configuracion', {}), 302);
  const visita = cliente(() => base);
  assert.match((await visita.pedir('/registro')).html, /registro está cerrado/);
  await visita.pedir('/login');
  assert.equal(await estado(visita, '/registro', { nombre: 'Z' }), 403);
});

test('cambiar la contraseña exige la actual', async () => {
  const c = await como('empleado');
  await c.pedir('/perfil');
  const datos = { nombre: 'Emilio Empleado', email: 'empleado@stocklink.es', contrasena: 'otraclave123' };
  assert.equal(await estado(c, '/perfil', { ...datos, actual: 'mala' }), 422);
  assert.equal(await estado(c, '/perfil', { ...datos, actual: 'stocklink123' }), 302);
  assert.equal((await cliente(() => base).entrar('empleado@stocklink.es', 'otraclave123')).destino, '/panel');
});

test('los datos anteriores a los roles se adaptan', () => {
  const datos = {
    usuarios: [{ id: 1, email: 'admin@stocklink.es' }],
    empresas: [{ id: 1, usuarioId: 1 }, { id: 2, usuarioId: 1 }],
    categorias: [{ id: 1, nombre: 'Común' }],
    productos: [{ id: 1, empresaId: 1, categoriaId: 1 }, { id: 2, empresaId: 2, categoriaId: 1 }],
    almacenes: [],
  };
  assert.equal(migrar(datos), true);
  assert.deepEqual(datos.usuarios.map((u) => u.rol), ['gerente', 'administrador']);
  assert.deepEqual(datos.categorias.map((c) => c.empresaId), [1, 2]);
  assert.deepEqual(datos.productos.map((p) => p.categoriaId), [1, 2]);
  assert.equal(migrar(datos), false);
});
