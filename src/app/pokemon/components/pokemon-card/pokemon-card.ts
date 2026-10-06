import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Pokemon } from '../../interfaces/pokemon';
import { PokemonListService } from '../../services/pokemon-list/pokemon-list.service';
import { formatId, typeLabel } from '../../labels';

@Component({
  selector: 'app-pokemon-card',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './pokemon-card.html',
  styleUrl: './pokemon-card.css',
})
export class PokemonCardComponent {

  pokemon = input.required<Pokemon>();

  readonly typeLabel = typeLabel;
  readonly formatId = formatId;

  // Only one card at a time shares its artwork with the detail page
  isShared = computed(() => this.listService.lastViewedId() === this.pokemon().id);

  constructor(private listService: PokemonListService) {}

  markViewed(): void {
    this.listService.lastViewedId.set(this.pokemon().id);
  }
}
