// Matriz de permisos (Sprint 4 · 2.1). Es el único sitio donde se decide qué puede hacer cada rol.
const ADMIN = 'administrador';
const GERENTE = 'gerente';
const ENCARGADO = 'encargado';
const EMPLEADO = 'empleado';

const ROLES = {
  [ADMIN]: 'Administrador',
  [GERENTE]: 'Gerente',
  [ENCARGADO]: 'Encargado',
  [EMPLEADO]: 'Empleado',
};
// Roles que trabajan solo con los almacenes que tienen asignados
const ROLES_DE_EQUIPO = [ENCARGADO, EMPLEADO];

const GESTORES = [ADMIN, GERENTE];
const RESPONSABLES = [GERENTE, ENCARGADO];
const OPERATIVOS = [GERENTE, ENCARGADO, EMPLEADO];

// "seccion.accion" -> roles que pueden hacerlo. Lo que no aparece, no lo puede hacer nadie.
const PERMISOS = {
  'configuracion.editar': [ADMIN],

  'usuarios.ver': GESTORES,
  'usuarios.crear': GESTORES,
  'usuarios.editar': GESTORES,

  'empresas.ver': GESTORES,
  'empresas.crear': GESTORES,
  'empresas.editar': GESTORES,
  'empresas.eliminar': GESTORES,

  'almacenes.ver': RESPONSABLES,
  'almacenes.crear': [GERENTE],
  'almacenes.editar': RESPONSABLES,
  'almacenes.eliminar': [GERENTE],

  'categorias.ver': RESPONSABLES,
  'categorias.crear': RESPONSABLES,
  'categorias.editar': RESPONSABLES,
  'categorias.eliminar': RESPONSABLES,

  'panel.ver': OPERATIVOS,
  'precios.ver': RESPONSABLES,

  'productos.ver': OPERATIVOS,
  'productos.crear': RESPONSABLES,
  'productos.editar': RESPONSABLES,
  'productos.eliminar': RESPONSABLES,

  'movimientos.ver': OPERATIVOS,
  'movimientos.crear': OPERATIVOS,
  'movimientos.traspasar': RESPONSABLES,
  'movimientos.editar': RESPONSABLES,
  'movimientos.eliminar': RESPONSABLES,
};

const puede = (rol, permiso) => Boolean(PERMISOS[permiso]?.includes(rol));

module.exports = { ADMIN, GERENTE, ENCARGADO, EMPLEADO, ROLES, ROLES_DE_EQUIPO, puede };
