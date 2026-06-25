import { Component, signal } from '@angular/core';
import { Home } from './pokemon/pages/home/home';


@Component({
  selector: 'app-root',
  imports: [ Home],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('neurobit-pokedex');
}
