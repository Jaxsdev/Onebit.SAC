# Aplicación del portafolio de 1Bit

Astro y TypeScript con un servidor Node.js. SQLite guarda los proyectos, las consultas y las imágenes de portada.

## Desarrollo

Con Node.js 24 o superior, ejecuta desde esta carpeta:

```sh
npm ci
npm run setup
npm run dev
```

Abre [localhost:4321](http://localhost:4321). Para entrar a [localhost:4321/admin](http://localhost:4321/admin), usa el valor de `ADMIN_PASSWORD` de tu archivo `.env`. El script de preparación conserva el archivo si ya existe.

## Áreas de trabajo

| Ruta | Uso |
| --- | --- |
| `src/pages/` | Portada, catálogo, fichas, contacto y panel privado. |
| `src/components/` | Arte de portada, tarjetas y vistas de proyecto. |
| `src/lib/content.ts` | Servicios y casos conceptuales. |
| `src/lib/db.ts` | Persistencia de proyectos, portadas y consultas. |
| `public/brand/` | Variantes del logotipo para el sitio. |
| `src/styles/` | Sistema visual, estilos responsivos y acentos retro. |
| `src/scripts/bit-scene.ts` | Visor 3D, vistas de Cubit, movimiento por puntero y pausa. |
| `src/scripts/cubit-model.ts` | Geometría y colores de la mascota Cubit. |
| `src/scripts/cubit-walk.ts` | Paseo, giro y saludo de Cubit en la portada. |
| `src/components/WorkflowDemo.astro` | Demostración interactiva de un pedido. |

El panel permite subir portadas PNG, JPG o WebP, guardar borradores, publicar, editar y retirar casos. El formulario de contacto guarda consultas en el panel. El equipo responde desde su propio correo.

## Producción

Consulta la [guía de despliegue](../docs/despliegue.md) para publicar con Node o Docker Compose. Ejecuta `npm run build` para generar la aplicación y `npm start` para arrancar la compilación local.
