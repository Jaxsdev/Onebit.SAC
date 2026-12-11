<p align="center">
  <img src="portfolio-1bit/public/brand/logo.svg" alt="1Bit" width="160">
</p>

# Portafolio empresarial de 1Bit

**Ingeniería de software a medida para mypes y pymes.** El sitio presenta nuestros servicios y proyectos, y permite publicar nuevos casos desde un panel privado.

[Ver capturas](#capturas) · [Ejecutar en local](#ejecutar-en-local) · [Guía de despliegue](docs/despliegue.md) · [Identidad de marca](docs/marca/README.md)

![Recorrido de las tarjetas de beneficios de 1Bit](docs/capturas/recorrido.gif)

## Qué incluye

| Área | Contenido |
| --- | --- |
| Sitio público | Presentación de 1Bit, servicios, catálogo filtrable y fichas de proyecto. |
| Experiencia visual | Tarjetas de beneficios que rotan automáticamente y mascota 3D interactiva. Cubit camina por la portada y saluda cuando lo seleccionas. |
| Panel privado | Creación y edición de casos, carga de portadas, borradores y publicaciones. |
| Contacto | Formulario con bandeja de consultas en el panel. |
| Datos | SQLite guarda los proyectos, las imágenes y las consultas. |

## Capturas

Capturas de la aplicación en ejecución. Los proyectos que aparecen como «Caso conceptual» son demostraciones.

![Portada del sitio de 1Bit en escritorio](docs/capturas/portada.webp)

[Ver el saludo de Cubit](docs/capturas/saludo.webp) · [Ver el modelo desde cuatro ángulos](docs/capturas/cubit.webp)

<details>
<summary>Ver catálogo, ficha, servicios y versión móvil</summary>

| Catálogo de proyectos | Ficha de proyecto |
| --- | --- |
| ![Listado filtrable de proyectos](docs/capturas/proyectos.webp) | ![Ficha del caso conceptual de inventario](docs/capturas/caso.webp) |

| Servicios | Portada móvil |
| --- | --- |
| ![Sección de servicios de 1Bit](docs/capturas/servicios.webp) | <img src="docs/capturas/movil.webp" alt="Portada de 1Bit en un teléfono" width="250"> |

</details>

## Estructura

```text
.
├── .github/workflows/   Compilación de Astro e imagen Docker
├── docs/
│   ├── capturas/        Capturas reales y recorrido animado
│   ├── marca/           Manual y logotipos aprobados
│   └── despliegue.md    Guía de publicación y persistencia
├── portfolio-1bit/      Aplicación Astro, componentes y panel
├── Dockerfile
└── compose.yaml
```

## Ejecutar en local

Con Node.js 24 o superior:

```sh
cd portfolio-1bit
npm ci
npm run setup
npm run dev
```

Abre [localhost:4321](http://localhost:4321). El [panel privado](http://localhost:4321/admin) usa el valor de `ADMIN_PASSWORD` generado en `portfolio-1bit/.env`.

## Publicar

El repositorio incluye un **Dockerfile de producción** y una configuración de **Docker Compose** con volumen persistente. También puedes compilar y ejecutar la aplicación directamente en un servidor Node. La [guía de despliegue](docs/despliegue.md) cubre el dominio, HTTPS, las variables de entorno y el respaldo de datos.
