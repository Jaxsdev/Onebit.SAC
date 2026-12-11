# Publicar el portafolio de 1Bit

El portafolio utiliza Astro con servidor Node.js. El panel, el formulario de contacto y el catálogo usan SQLite y necesitan un volumen persistente. Esta configuración está pensada para una sola instancia. El dominio y el proveedor de alojamiento se definen al publicar.

## Docker Compose en un servidor

1. Clona el repositorio en un servidor con Docker y el complemento Docker Compose.
2. Desde la raíz, ejecuta `cd portfolio-1bit && npm run setup` si tienes Node instalado, o genera una contraseña de al menos 12 caracteres y una clave aleatoria de sesión de al menos 32 caracteres. Guárdalas en un archivo de entorno local del servidor.
3. Configura `SITE_URL=https://tu-dominio.example` junto con `ADMIN_PASSWORD` y `SESSION_SECRET`. Usa el mismo `SITE_URL` al compilar y ejecutar. Para una vista exclusivamente local puedes omitir `SITE_URL`.
4. Desde la raíz, compila y enciende la instancia.

```sh
docker compose --env-file portfolio-1bit/.env up -d --build
docker compose --env-file portfolio-1bit/.env ps
```

El servicio escucha por defecto en `127.0.0.1:4321` del servidor. Si el puerto está ocupado, configura `HOST_PORT` en el archivo de entorno. El volumen `onebit-data` conserva SQLite, las portadas y las consultas entre reconstrucciones. [Documentación de volúmenes de Docker](https://docs.docker.com/engine/storage/volumes/).

## Dominio y HTTPS

Apunta el DNS al servidor y pon un proxy HTTPS delante del puerto local. Un Caddyfile mínimo en el servidor se vería así:

```caddyfile
tu-dominio.example {
    reverse_proxy 127.0.0.1:4321
}
```

Usa el dominio real también en `SITE_URL`. Conserva el host público y asegúrate de que el proxy reemplace los encabezados de reenvío enviados por visitantes. Con el origen público configurado, el servidor valida los formularios contra ese origen y utiliza cookies seguras en HTTPS.

## Alternativa con Node.js 24

Configura las variables en los entornos de compilación y ejecución, y monta `ONEBIT_DATA_DIR` en un directorio persistente con permisos de escritura para el usuario del servidor. Luego, desde `portfolio-1bit`:

```sh
npm ci
npm run build
npm start
```

En un alojamiento que inyecte el puerto, conserva su variable `PORT` y usa `HOST=0.0.0.0` si el proveedor lo solicita. Configura `/salud` como ruta de disponibilidad. [Adaptador Node de Astro](https://docs.astro.build/en/guides/integrations-guide/node/).

## Antes de abrir el sitio al público

- Comprueba el dominio con HTTPS y las rutas públicas del portafolio.
- Entra a `/admin`, publica un primer caso autorizado y revisa su ficha y portada.
- Envía una consulta de ejemplo desde el dominio y revisa que llegue al panel.
- Decide si mantendrás las demostraciones conceptuales. Sus textos viven en [content.ts](../portfolio-1bit/src/lib/content.ts).
- Configura copias consistentes del volumen. Para copiar la base como archivo, detén primero la instancia y respalda el volumen completo. Conserva la contraseña y la clave de sesión fuera del repositorio.
