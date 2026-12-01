import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { IonApp } from '@ionic/angular/standalone';
@Component({
  selector: 'app-root', imports: [RouterLink, RouterLinkActive, RouterOutlet, IonApp],
  template: `<ion-app><div class="shell">
    <header><a class="brand" routerLink="/inicio"><span aria-hidden="true">▶</span> Cineoteca</a>
      <nav aria-label="Principal">
        <a routerLink="/inicio" routerLinkActive="active" ariaCurrentWhenActive="page">Inicio</a>
        <a routerLink="/buscar" routerLinkActive="active" ariaCurrentWhenActive="page">Buscar</a>
        <a routerLink="/favoritos" routerLinkActive="active" ariaCurrentWhenActive="page">Favoritos</a>
      </nav>
    </header>
    <main><router-outlet /></main>
    <footer>Cineoteca · <a href="https://es.wikipedia.org/">Wikipedia</a> · <a href="https://www.themoviedb.org/">Imágenes de TMDB</a></footer>
  </div></ion-app>`
})
export class AppComponent {}


