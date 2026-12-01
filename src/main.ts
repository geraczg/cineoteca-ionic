import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, RouteReuseStrategy, withHashLocation } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';

bootstrapApplication(AppComponent, {
  providers: [provideIonicAngular(), provideRouter(routes, withHashLocation()), { provide: RouteReuseStrategy, useClass: IonicRouteStrategy }]
}).catch(console.error);

if ('serviceWorker' in navigator && !location.port.match(/^4200$/)) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(error => console.error('No se pudo activar la PWA', error));
  });
}
