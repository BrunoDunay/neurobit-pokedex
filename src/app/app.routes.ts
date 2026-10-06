import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'pokemon',
    pathMatch: 'full'
  },

  {
    path: 'home',
    loadComponent: () =>
      import('./pokemon/pages/home/home').then(m => m.Home)
  },

  {
    path: 'pokemon',
    title: 'Pokédex',
    loadComponent: () =>
      import('./pokemon/pages/pokemon-list/pokemon-list').then(m => m.PokemonListComponent)
  },

  {
    path: 'pokemon/:id',
    loadComponent: () =>
      import('./pokemon/pages/pokemon-detail/pokemon-detail').then(m => m.PokemonDetailComponent)
  },

  {
    path: '404',
    title: 'No encontrado · Pokédex',
    loadComponent: () =>
      import('./shared/not-found/not-found').then(m => m.NotFound)
  },

  {
    path: '**',
    redirectTo: '404'
  }
];