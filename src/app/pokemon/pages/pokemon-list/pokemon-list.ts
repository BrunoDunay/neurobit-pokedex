import { Component, OnInit, signal, computed } from '@angular/core';
import { Pokemon } from '../../interfaces/pokemon';
import { PokemonCardComponent } from '../../components/pokemon-card/pokemon-card';
import { PokemonListService } from '../../services/pokemon-list/pokemon-list.service';
import { Loading } from '../../../shared/loading/loading';

@Component({
  selector: 'app-pokemon-list',
  imports: [PokemonCardComponent, Loading],
  templateUrl: './pokemon-list.html',
  styleUrl: './pokemon-list.css',
})
export class PokemonListComponent implements OnInit {

  pokemonTypes = [
    'normal', 'fire', 'water', 'electric', 'grass', 'ice',
    'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
    'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'
  ];

  pokemons = signal<Pokemon[]>([]);
  pageSize = 20;
  currentOffset = signal(0);
  totalCount = signal(0);
  loading = signal(true);

  selectedType = signal<string | null>(null);
  typeRefs = signal<{ name: string; url: string }[]>([]);

  totalPages = computed(() => Math.ceil(this.totalCount() / this.pageSize));
  currentPage = computed(() => this.currentOffset() / this.pageSize + 1);
  hasNext = computed(() => this.currentOffset() + this.pageSize < this.totalCount());
  hasPrevious = computed(() => this.currentOffset() > 0);
  rangeStart = computed(() => this.currentOffset() + 1);
  rangeEnd = computed(() => Math.min(this.currentOffset() + this.pageSize, this.totalCount()));

  constructor(private service: PokemonListService) {}

  ngOnInit(): void {
    this.loadPage();
  }

  selectType(type: string): void {
    if (this.selectedType() === type) {
      this.clearFilter();
      return;
    }

    this.selectedType.set(type);
    this.currentOffset.set(0);
    this.loading.set(true);

    this.service.getPokemonRefsByType(type).subscribe(refs => {
      this.typeRefs.set(refs);
      this.totalCount.set(refs.length);
      this.loadTypePage();
    });
  }

  clearFilter(): void {
    this.selectedType.set(null);
    this.typeRefs.set([]);
    this.currentOffset.set(0);
    this.loadPage();
  }

  private loadTypePage(): void {
    this.loading.set(true);
    const start = this.currentOffset();
    const end = start + this.pageSize;
    const refsForPage = this.typeRefs().slice(start, end);

    this.service.getDetailsForRefs(refsForPage).subscribe(pokemons => {
      this.pokemons.set(pokemons);
      this.loading.set(false);
    });
  }

  loadPage(): void {
    this.loading.set(true);
    this.service.getPokemons(this.pageSize, this.currentOffset()).subscribe(response => {
      this.pokemons.set(response.pokemons);
      this.totalCount.set(response.count);
      this.loading.set(false);
    });
  }

  nextPage(): void {
    if (this.hasNext()) {
      this.currentOffset.set(this.currentOffset() + this.pageSize);
      this.selectedType() ? this.loadTypePage() : this.loadPage();
    }
  }

  previousPage(): void {
    if (this.hasPrevious()) {
      this.currentOffset.set(this.currentOffset() - this.pageSize);
      this.selectedType() ? this.loadTypePage() : this.loadPage();
    }
  }
}