import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { combineLatest } from 'rxjs';
import { IonButton, IonSearchbar } from '@ionic/angular/standalone';
import { FavoritesService, Movie, MoviesService, normalize } from './movies.service';

type Shelf = { title: string; movies: Movie[] };
@Component({
  imports: [RouterLink, IonButton, IonSearchbar],
  templateUrl: './catalog.page.html'
})
export class CatalogPage {
  readonly catalog = inject(MoviesService);
  readonly favorites = inject(FavoritesService);
  readonly page = signal('');
  readonly query = signal('');
  readonly shelves = signal<Shelf[]>([]);
  readonly remoteResults = signal<Movie[]>([]);
  readonly movie = signal<Movie | undefined>(undefined);
  readonly status = signal('');
  readonly announcement = signal('');
  readonly busy = signal(false);
  readonly results = computed(() => {
    const term = normalize(this.query());
    return term ? [...this.catalog.selections.filter(movie => normalize(movie.title).includes(term)), ...this.remoteResults()] : [];
  });
  readonly groups = computed(() => {
    const groups = new Map<string, Movie[]>();
    for (const movie of this.favorites.movies()) {
      const list = groups.get(movie.genre) ?? [];
      list.push(movie);
      groups.set(movie.genre, list);
    }
    return Array.from(groups, ([title, movies]) => ({ title, movies }));
  });
  private revision = 0;
  private controller?: AbortController;
  private searchController?: AbortController;
  private timer?: ReturnType<typeof setTimeout>;

  search(value: string) {
    this.query.set(value);
    this.remoteResults.set([]);
    this.searchController?.abort();
    clearTimeout(this.timer);
    this.status.set('');
    const term = value.trim();
    this.busy.set(term.length >= 2);
    if (term.length < 2) return;
    const controller = new AbortController();
    this.searchController = controller;
    this.timer = setTimeout(async () => {
      try {
        const results = await this.catalog.search(term, controller.signal);
        if (!controller.signal.aborted) this.remoteResults.set(results);
      } catch {
        if (!controller.signal.aborted) this.status.set('No hay conexión con el catálogo en línea. Se muestran coincidencias de la selección local.');
      } finally {
        if (!controller.signal.aborted) this.busy.set(false);
      }
    }, 400);
  }

  constructor() {
    const route = inject(ActivatedRoute);
    inject(DestroyRef).onDestroy(() => {
      this.controller?.abort();
      this.searchController?.abort();
      clearTimeout(this.timer);
    });
    combineLatest([route.data, route.paramMap]).pipe(takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(([data, params]) => {
        this.page.set(data['page']);
        void this.refresh(params.get('id'));
      });
  }
  async refresh(id: string | null = null) {
    const revision = ++this.revision;
    this.controller?.abort();
    const controller = new AbortController();
    this.controller = controller;
    this.status.set('');
    this.announcement.set('');
    this.busy.set(false);
    if (this.page() === 'favoritos' || this.page() === 'buscar') return;
    this.busy.set(true);
    if (id) {
      this.movie.set(undefined);
      const saved = this.favorites.movies().find(item => item.id === id);
      try {
        const movie = saved ?? await this.catalog.find(id, controller.signal);
        if (revision === this.revision) {
          this.movie.set(movie);
          if (!movie) this.status.set('No encontramos esta película.');
        }
      } catch {
        if (revision === this.revision) this.status.set('No pudimos consultar esta película.');
      }
    } else {
      try {
        const movies = await this.catalog.search('Batman', controller.signal);
        if (revision === this.revision && movies.length) this.shelves.set([{title: 'Colección Batman', movies}]);
      } catch {
        if (revision === this.revision) this.status.set('El catálogo en línea no está disponible.');
      }
    }
    if (revision === this.revision) this.busy.set(false);
  }
  toggle(movie: Movie) {
    try {
      this.announcement.set(this.favorites.toggle(movie) ? 'Película guardada en favoritos.' : 'Película eliminada de favoritos.');
    } catch { this.announcement.set('El navegador no permitió actualizar los favoritos.'); }
  }
  hideBroken(event: Event) { (event.target as HTMLImageElement).hidden = true; }
}

