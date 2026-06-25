import { Component, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PokemonDetailService } from '../../services/pokemon-detail/pokemon-detail.service';
import { PokemonDetail } from '../../interfaces/pokemon-detail';
import { Loading } from '../../../shared/loading/loading';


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

  constructor(
    private route: ActivatedRoute,
    private service: PokemonDetailService,
    private router: Router
  ) {
    this.route.paramMap.subscribe(params => {
      this.loading.set(true);
      const id = Number(params.get('id'));
      this.service.getPokemonById(id).subscribe(data => {
        this.pokemon.set(data);
        this.loading.set(false);
      });
    });
  }

  goBack(): void {
    this.router.navigate(['/pokemon']); 
  }
}