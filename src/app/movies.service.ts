import { Injectable, signal } from '@angular/core';

export interface Movie {
  id: string; title: string; poster: string; genre: string;
  year?: string; overview?: string; cast?: string[];
}
const selections: Movie[] = [
  { id: 'local-157336', title: 'Interestelar', poster: 'posters/interstellar.jpg', genre: 'Ciencia ficción', year: '2014', overview: 'Un grupo de exploradores viaja por un agujero de gusano en busca de un nuevo hogar para la humanidad.', cast: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain'] },
  { id: 'local-27205', title: 'El origen', poster: 'posters/inception.jpg', genre: 'Ciencia ficción', year: '2010', overview: 'Un experto en infiltrarse en los sueños recibe el encargo de implantar una idea en la mente de un heredero.', cast: ['Leonardo DiCaprio', 'Joseph Gordon-Levitt', 'Elliot Page'] },
  { id: 'local-603', title: 'Matrix', poster: 'posters/matrix.jpg', genre: 'Acción', year: '1999', overview: 'Neo descubre que su realidad es una simulación y se une a quienes intentan liberarse de ella.', cast: ['Keanu Reeves', 'Laurence Fishburne', 'Carrie-Anne Moss'] },
  { id: 'local-438631', title: 'Duna', poster: 'posters/dune.jpg', genre: 'Ciencia ficción', year: '2021', overview: 'Paul Atreides llega a Arrakis, un planeta desértico disputado por el control de un recurso crucial.', cast: ['Timothée Chalamet', 'Rebecca Ferguson', 'Oscar Isaac'] },
  { id: 'local-129', title: 'El viaje de Chihiro', poster: 'posters/chihiro.jpg', genre: 'Animación', year: '2001', overview: 'Chihiro debe trabajar en una casa de baños para espíritus mientras busca la manera de rescatar a sus padres.' },
  { id: 'local-10681', title: 'WALL·E', poster: 'posters/walle.jpg', genre: 'Animación', year: '2008', overview: 'Un robot solitario que limpia la Tierra conoce a EVA y termina siguiendo su misión al espacio.' }
];
interface FilmArticle {
  pageid: number;
  title: string;
  index?: number;
  extract?: string;
  thumbnail?: { source: string };
}
export const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

@Injectable({ providedIn: 'root' })
export class MoviesService {
  readonly selections = selections;
  private readonly known = new Map<string, Movie>();

  async search(term: string, signal: AbortSignal): Promise<Movie[]> {
    const params = { generator: 'search', gsrsearch: term + ' película', gsrnamespace: '0', gsrlimit: '14' };
    const movies = await this.request(params, signal);
    return movies.filter(movie => movie.overview && /película|filme|largometraje/i.test(movie.overview.slice(0, 320)));
  }

  async find(id: string, signal: AbortSignal): Promise<Movie | undefined> {
    const existing = selections.find(movie => movie.id === id) ?? this.known.get(id);
    if (existing || !/^wiki-\d+$/.test(id)) return existing;
    return (await this.request({ pageids: id.slice(5) }, signal)).find(movie => movie.id === id);
  }

  private async request(params: Record<string, string>, signal: AbortSignal): Promise<Movie[]> {
    const query = new URLSearchParams({
      action: 'query', format: 'json', formatversion: '2', origin: '*',
      prop: 'extracts|pageimages', exintro: '1', explaintext: '1', exlimit: 'max',
      exsentences: '3', piprop: 'thumbnail', pithumbsize: '330', pilimit: 'max', ...params
    });
    const response = await fetch('https://es.wikipedia.org/w/api.php?' + query, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(8000)])
    });
    if (!response.ok) throw new Error('Catálogo no disponible');
    const result = await response.json() as { error?: unknown; query?: { pages?: FilmArticle[] } };
    if (result.error) throw new Error('Error en la respuesta de MediaWiki');
    const pages = result.query?.pages ?? [];
    return pages.filter(page => page.pageid > 0).sort((a, b) => (a.index ?? 0) - (b.index ?? 0)).map(page => {
      const movie = {
        id: 'wiki-' + page.pageid, title: page.title, genre: 'Otros',
        poster: page.thumbnail?.source.startsWith('https://') ? page.thumbnail.source : '',
        overview: page.extract
      };
      this.known.set(movie.id, movie);
      return movie;
    });
  }
}
@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly key = 'cineoteca.favorites.v1';
  private readonly stored = signal<Movie[]>(this.read());
  readonly movies = this.stored.asReadonly();
  private read(): Movie[] {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(this.key) ?? '[]');
      return Array.isArray(value) ? value.filter(movie => typeof movie?.id === 'string' && typeof movie?.title === 'string' && typeof movie?.genre === 'string') : [];
    } catch { return []; }
  }
  contains(id: string): boolean { return this.movies().some(movie => movie.id === id); }
  toggle(movie: Movie): boolean {
    const removing = this.contains(movie.id);
    const next = removing ? this.movies().filter(item => item.id !== movie.id) : [...this.movies(), movie];
    localStorage.setItem(this.key, JSON.stringify(next));
    this.stored.set(next);
    return !removing;
  }
}


