import { Routes } from '@angular/router';
import { CatalogPage } from './catalog.page';
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'inicio' },
  { path: 'inicio', component: CatalogPage, data: { page: 'inicio' } },
  { path: 'buscar', component: CatalogPage, data: { page: 'buscar' } },
  { path: 'favoritos', component: CatalogPage, data: { page: 'favoritos' } },
  { path: 'pelicula/:id', component: CatalogPage, data: { page: 'detalle' } },
  { path: '**', redirectTo: 'inicio' }
];
