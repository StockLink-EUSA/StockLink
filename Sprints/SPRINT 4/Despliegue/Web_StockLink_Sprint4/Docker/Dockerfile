
# Utilizamos Nginx en su versión Alpine.
# Alpine es una distribución ligera que reduce el tamaño de la imagen.
FROM nginx:alpine

# Copiamos todos los archivos del proyecto
# desde la raíz de Web_StockLink_Sprint4
# al directorio público de Nginx dentro del contenedor.
#
# Aquí se incluyen los HTML, JS, CSS y assets.
COPY . /usr/share/nginx/html/

# Copiamos nuestra configuración personalizada de Nginx.
# Sustituye la configuración predeterminada del servidor.
COPY Docker/nginx.conf /etc/nginx/conf.d/default.conf

# Indicamos que el contenedor utiliza el puerto 80.
EXPOSE 80
