# Cineoteca

Biblioteca de películas de la Sección 10 del curso de Ionic con Angular. Explora una selección de películas, busca títulos, abre sus fichas y guarda tus favoritos por género.

## Tecnologías

- Ionic 8 y Angular 20 con TypeScript. Se adaptó el trabajo de Ionic 6 del curso a componentes standalone.
- Angular Router con rutas hash para que los enlaces directos funcionen en hosting estático.
- API pública de MediaWiki en español para búsqueda, miniaturas y fichas remotas. Los resultados se filtran por términos asociados a películas. La selección local incluye fichas escritas para este proyecto.
- Web Storage (`localStorage`) para favoritos. Los favoritos pertenecen al navegador y al origen de la PWA.
- Manifiesto, íconos y service worker para instalación y acceso sin conexión a la interfaz, selección local y favoritos después de la primera carga. La búsqueda remota necesita conexión.

## Instalación y ejecución local

Requiere Node.js 22 y npm.

```bash
npm ci
npm start
```

Abre <http://localhost:4200>. Para probar el service worker, compila y sirve el resultado en localhost.

```bash
npm run build
python -m http.server 4173 --directory www/browser
```

Abre <http://localhost:4173>. La instalación está disponible desde el menú del navegador en navegadores compatibles con PWA.

## Despliegue

El workflow **Publicar PWA** compila y despliega `www/browser` en GitHub Pages. En Settings → Pages, selecciona **GitHub Actions** como origen. El despliegue se ejecuta al subir a `main` o al lanzar el workflow manualmente.

## Arquitectura

`app.routes.ts` define Inicio, Buscar, Favoritos y Detalle. `CatalogPage` presenta el estado de cada vista, y `MoviesService` consulta MediaWiki y obtiene la selección local. `FavoritesService` persiste la lista y la expone como una señal de Angular. La hoja de estilos usa carriles horizontales para explorar y una cuadrícula adaptable para la búsqueda.

## Créditos

- Actividad de referencia — Sección 10 de *Legacy – Ionic 6: Crear aplicaciones iOS, Android con Angular*.
- Textos remotos — colaboradores de Wikipedia, CC BY-SA. Cada ficha enlaza su artículo de origen. Las miniaturas de Wikipedia están sujetas a las condiciones del archivo indicado en el artículo.
- Pósteres e imagen de portada de la selección local — [The Movie Database](https://www.themoviedb.org/). Este proyecto no está respaldado ni certificado por TMDB.

