# Neurobit Pokédex

Aplicación web desarrollada en Angular 22 que consume la PokeAPI para mostrar una lista paginada de Pokémon, así como la vista de detalle de cada uno de ellos.

## Características

- Lista paginada de Pokémon desde la PokeAPI
- Vista de detalle con información completa del Pokémon
- Navegación entre listado y detalle mediante rutas de Angular
- Diseño responsivo con Bootstrap y estilos personalizados
- Interfaz visual inspirada en una Pokédex

## Tecnologías usadas

- Angular 22
- TypeScript
- Bootstrap 5
- RxJS
- PokeAPI

## Requisitos previos

Asegúrate de tener instalado:

- Node.js
- npm

## Instalación

1. Clona el repositorio:

```bash
git clone <url-del-repositorio>
cd neurobit-pokedex
```

2. Instala las dependencias:

```bash
npm install
```

## Ejecución

Inicia el servidor de desarrollo:

```bash
npm start
```

Luego abre tu navegador en:

```text
http://localhost:4200/
```

## Construcción para producción

```bash
npm run build
```

Los archivos compilados se generarán en la carpeta `dist/`.

## Estructura del proyecto

- `src/app/pokemon/pages` → vistas principales de listado y detalle
- `src/app/pokemon/services` → servicios para consumir la API
- `src/app/pokemon/components` → componentes reutilizables
- `src/app/shared` → componentes compartidos como navbar y loading

## Autor

Proyecto desarrollado como parte del ejercicio técnico de reclutamiento de Neurobit.
