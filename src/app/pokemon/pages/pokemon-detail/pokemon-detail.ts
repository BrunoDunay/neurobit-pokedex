import { Component, signal } from '@angular/core';
import { Location } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { EMPTY, catchError, map, switchMap, tap } from 'rxjs';
import { PokemonDetailService } from '../../services/pokemon-detail/pokemon-detail.service';
import { PokemonListService } from '../../services/pokemon-list/pokemon-list.service';
import { PokemonDetail, artworkOf } from '../../interfaces/pokemon-detail';
import { Loading } from '../../../shared/loading/loading';
import { formatId, statLabel, typeLabel } from '../../labels';


@Component({
  selector: 'app-pokemon-detail',
  standalone: true,
  imports: [Loading],
  templateUrl: './pokemon-detail.html',
  styleUrl: './pokemon-detail.css',
})
export class PokemonDetailComponent {

  pokemon = signal<PokemonDetail | undefined>(undefined);

  loading = signal(true);

  readonly typeLabel = typeLabel;
  readonly statLabel = statLabel;
  readonly formatId = formatId;
  readonly artworkOf = artworkOf;

  constructor(
    private route: ActivatedRoute,
    private service: PokemonDetailService,
    private listService: PokemonListService,
    private router: Router,
    private location: Location,
    private title: Title
  ) {
    this.route.paramMap.pipe(
      map(params => Number(params.get('id'))),
      tap(id => {
        this.loading.set(true);
        this.listService.lastViewedId.set(id);
      }),
      switchMap(id =>
        this.service.getPokemonById(id).pipe(
          catchError(() => {
            this.router.navigate(['/404'], { skipLocationChange: true });
            return EMPTY;
          })
        )
      ),
      takeUntilDestroyed()
    ).subscribe(data => {
      this.pokemon.set(data);
      this.loading.set(false);
      this.title.setTitle(`${data.name.charAt(0).toUpperCase()}${data.name.slice(1)} · Pokédex`);
    });
  }

  goBack(): void {
    // Returning through history keeps the list's page, filter and scroll position
    if (this.listService.cameFromList()) {
      this.location.back();
    } else {
      this.router.navigate(['/pokemon']);
    }
  }
}
