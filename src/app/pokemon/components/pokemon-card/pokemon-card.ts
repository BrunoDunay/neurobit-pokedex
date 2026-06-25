import { Component, input } from '@angular/core';
import { Router } from '@angular/router';
import { Pokemon } from '../../interfaces/pokemon';

@Component({
  selector: 'app-pokemon-card',
  standalone: true,
  templateUrl: './pokemon-card.html',
  styleUrl: './pokemon-card.css',
})
export class PokemonCardComponent {

  pokemon = input.required<Pokemon>();

  constructor(private router: Router) {}

  goToDetail(): void {
    this.router.navigate(['/pokemon', this.pokemon().id]);
    console.log(this.pokemon().id);
  }
}