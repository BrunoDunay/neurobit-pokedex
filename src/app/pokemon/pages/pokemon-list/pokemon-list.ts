import { Component, signal, computed } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject, EMPTY, catchError, combineLatest, map, switchMap, tap } from 'rxjs';
import { Pokemon } from '../../interfaces/pokemon';
import { PokemonCardComponent } from '../../components/pokemon-card/pokemon-card';
import { PokemonListService } from '../../services/pokemon-list/pokemon-list.service';
import { POKEMON_TYPES, typeLabel } from '../../labels';

@Component({
  selector: 'app-pokemon-list',
  imports: [PokemonCardComponent],
  templateUrl: './pokemon-list.html',
  styleUrl: './pokemon-list.css',
})
export class PokemonListComponent {

  readonly pokemonTypes = POKEMON_TYPES;
  readonly typeLabel = typeLabel;

  pokemons = signal<Pokemon[]>([]);
  pageSize = 20;
  currentOffset = signal(0);
  totalCount = signal(0);
  loading = signal(true);
  failed = signal(false);

  selectedType = signal<string | null>(null);

  private reload = new BehaviorSubject<void>(undefined);

  readonly skeletons = Array.from({ length: this.pageSize }, (_, i) => i);

  totalPages = computed(() => Math.max(1, Math.ceil(this.totalCount() / this.pageSize)));
  currentPage = computed(() => this.currentOffset() / this.pageSize + 1);
  hasNext = computed(() => this.currentOffset() + this.pageSize < this.totalCount());
  hasPrevious = computed(() => this.currentOffset() > 0);
  rangeStart = computed(() => this.currentOffset() + 1);
  rangeEnd = computed(() => Math.min(this.currentOffset() + this.pageSize, this.totalCount()));

  constructor(
    private service: PokemonListService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.service.cameFromList.set(true);

    // Page and type live in the URL, so going back from a detail restores the same view
    combineLatest([this.route.queryParamMap, this.reload]).pipe(
      map(([params]) => {
        const type = params.get('type');
        const page = Math.floor(Number(params.get('page')));
        return {
          type: type && this.pokemonTypes.includes(type) ? type : null,
          page: page >= 1 ? page : 1
        };
      }),
      tap(({ type, page }) => {
        this.selectedType.set(type);
        this.currentOffset.set((page - 1) * this.pageSize);
        this.loading.set(true);
        this.failed.set(false);
      }),
      switchMap(({ type }) =>
        this.service.getPage(type, this.pageSize, this.currentOffset()).pipe(
          catchError(() => {
            this.loading.set(false);
            this.failed.set(true);
            return EMPTY;
          })
        )
      ),
      takeUntilDestroyed()
    ).subscribe(page => {
      this.pokemons.set(page.pokemons);
      this.totalCount.set(page.count);
      this.loading.set(false);
    });
  }

  selectType(type: string): void {
    this.goTo(this.selectedType() === type ? null : type, 1);
  }

  nextPage(): void {
    if (this.hasNext()) {
      this.goTo(this.selectedType(), this.currentPage() + 1);
    }
  }

  previousPage(): void {
    if (this.hasPrevious()) {
      this.goTo(this.selectedType(), this.currentPage() - 1);
    }
  }

  retry(): void {
    this.reload.next();
  }

  private goTo(type: string | null, page: number): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { type, page: page > 1 ? page : null }
    });
  }
}
