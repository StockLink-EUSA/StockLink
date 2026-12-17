#!/usr/bin/env bash
# Comprueba que database/schema.sql se ejecuta sin errores en MySQL 8.4 (Docker)
# y que las tablas y columnas creadas coinciden con diccionario-de-datos.md.
# Uso (desde la carpeta database): bash verificar.sh
set -euo pipefail
cd "$(dirname "$0")"
NOMBRE=stocklink-schema-test
export MSYS_NO_PATHCONV=1

docker rm -f "$NOMBRE" >/dev/null 2>&1 || true
docker run -d --name "$NOMBRE" -e MYSQL_ROOT_PASSWORD=solo-pruebas -e MYSQL_DATABASE=stocklink mysql:8.4 >/dev/null

echo "Esperando a MySQL..."
until docker exec "$NOMBRE" mysqladmin ping -uroot -psolo-pruebas --silent >/dev/null 2>&1; do sleep 2; done
sleep 3  # el entrypoint reinicia el servidor una vez tras la inicialización
until docker exec "$NOMBRE" mysqladmin ping -uroot -psolo-pruebas --silent >/dev/null 2>&1; do sleep 2; done

echo "Ejecutando schema.sql..."
docker exec -i "$NOMBRE" mysql -uroot -psolo-pruebas stocklink < schema.sql 2>&1 | grep -v "Using a password" || true
echo "schema.sql ejecutado sin errores (si no hay mensajes ERROR arriba)."

TABLAS=$(docker exec "$NOMBRE" mysql -uroot -psolo-pruebas -N -B stocklink -e "SHOW TABLES" 2>/dev/null | wc -l)
COLS=$(docker exec "$NOMBRE" mysql -uroot -psolo-pruebas -N -B -e "SELECT COUNT(*) FROM information_schema.columns WHERE table_schema='stocklink'" 2>/dev/null)
DICT_T=$(grep -c '^## ' diccionario-de-datos.md)
DICT_C=$(grep -c '^| `' diccionario-de-datos.md)
echo "Tablas  en MySQL: $TABLAS | en el diccionario: $DICT_T"
echo "Columnas en MySQL: $COLS | en el diccionario: $DICT_C"
if [ "$TABLAS" = "$DICT_T" ] && [ "$COLS" = "$DICT_C" ]; then echo "OK: esquema y diccionario coinciden"; else echo "ERROR: no coinciden"; fi

docker rm -f "$NOMBRE" >/dev/null
