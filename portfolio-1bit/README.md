# Portafolio empresarial de 1Bit

Astro con TypeScript y un servidor Node.js. La identidad usa los vectores compactos aprobados de 1Bit y la paleta en blanco y negro.

## Desarrollo local

Requiere Node.js 24 o superior. Ejecuta los comandos desde esta carpeta.

```sh
npm install
npm run setup
npm run dev
```

Abre http://localhost:4321. Para ingresar a http://localhost:4321/admin usa el valor de ADMIN_PASSWORD de tu archivo .env. El script de preparación genera contraseña y clave de sesión. Si .env ya existe, conserva sus valores.

## Uso

- El panel permite subir una portada PNG, JPG o WebP, guardar borradores, publicar, editar y retirar publicaciones.
- Los proyectos publicados aparecen en el listado y los más recientes se muestran en la portada. El sitio incluye tres ejemplos identificados como casos conceptuales. Se editan desde src/lib/content.ts.
- El formulario de contacto guarda las consultas en la bandeja del panel. El equipo responde desde su propio correo.
- Los datos e imágenes se guardan en SQLite dentro de .data. Para cambiar la ruta configura ONEBIT_DATA_DIR.

## Producción

Ejecuta npm run build y npm start en un servidor Node. Usa HTTPS, configura ADMIN_PASSWORD y SESSION_SECRET con valores propios y monta ONEBIT_DATA_DIR sobre almacenamiento persistente con copias de respaldo. El servidor necesita acceder a la carpeta dist y al volumen de datos. Si usas un proxy inverso, transmite correctamente el host y protocolo externos para los formularios y las cookies. Consulta la guía del adaptador oficial: https://docs.astro.build/en/guides/integrations-guide/node/

El portafolio se desarrolló para una instancia Node con SQLite local. Para un despliegue con varias instancias, migra los datos a almacenamiento compartido antes de escalar.
