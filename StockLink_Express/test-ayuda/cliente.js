// Navegador mínimo: guarda la cookie y el token CSRF
module.exports = function cliente(base) {
  let cookie = '';
  let token = '';
  async function pedir(ruta, datos) {
    const res = await fetch(base() + ruta, {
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
    async entrar(email = 'gerente@stocklink.es', password = 'stocklink123') {
      await pedir('/login');
      const r = await pedir('/login', { email, password });
      await pedir('/panel');
      return r;
    },
  };
};
