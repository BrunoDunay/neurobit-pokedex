import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map, of, shareReplay, switchMap } from 'rxjs';
import { Pokemon } from '../../interfaces/pokemon';
import { PokemonDetail, artworkOf } from '../../interfaces/pokemon-detail';
import { PokemonDetailService } from '../pokemon-detail/pokemon-detail.service';

interface PokemonRef {
  name: string;
  url: string;
}

interface PokemonListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: PokemonRef[];
}

interface TypeResponse {
  pokemon: { pokemon: PokemonRef }[];
}

export interface PaginatedPokemons {
  pokemons: Pokemon[];
  count: number;
  next: string | null;
  previous: string | null;
}

export interface PokemonPage {
  pokemons: Pokemon[];
  count: number;
}

@Injectable({
  providedIn: 'root'
})
export class PokemonListService {

  private baseUrl = 'https://pokeapi.co/api/v2/pokemon';
  private typeUrl = 'https://pokeapi.co/api/v2/type';
  private cache = new Map<string, Observable<unknown>>();

  // Shared with the detail page so the artwork can travel between both views
  readonly lastViewedId = signal<number | null>(null);
  readonly cameFromList = signal(false);

  constructor(private http: HttpClient, private detailService: PokemonDetailService) {}

  getPage(type: string | null, limit: number, offset: number): Observable<PokemonPage> {
    if (!type) {
      return this.getPokemons(limit, offset);
    }

    return this.getPokemonRefsByType(type).pipe(
      switchMap(refs =>
        this.getDetailsForRefs(refs.slice(offset, offset + limit)).pipe(
          map(pokemons => ({ pokemons, count: refs.length }))
        )
      )
    );
  }

  getPokemons(limit = 20, offset = 0): Observable<PaginatedPokemons> {
    return this.cached<PokemonListResponse>(`${this.baseUrl}?limit=${limit}&offset=${offset}`)
      .pipe(
        switchMap(response =>
          this.getDetailsForRefs(response.results).pipe(
            map(pokemons => ({
              count: response.count,
              next: response.next,
              previous: response.previous,
              pokemons
            }))
          )
        )
      );
  }

  getPokemonRefsByType(type: string): Observable<PokemonRef[]> {
    return this.cached<TypeResponse>(`${this.typeUrl}/${type}`).pipe(
      map(response => response.pokemon.map(p => p.pokemon))
    );
  }

  getDetailsForRefs(refs: PokemonRef[]): Observable<Pokemon[]> {
    if (refs.length === 0) {
      return of([]);
    }

    const detailRequests = refs.map(ref => this.detailService.getPokemonById(this.idFromUrl(ref.url)));
    return forkJoin(detailRequests).pipe(map(details => this.mapDetails(details)));
  }

  private cached<T>(url: string): Observable<T> {
    let request = this.cache.get(url) as Observable<T> | undefined;

    if (!request) {
      request = this.http.get<T>(url).pipe(shareReplay(1));
      this.cache.set(url, request);
    }

    return request;
  }

  private idFromUrl(url: string): number {
    return Number(url.split('/').filter(Boolean).pop());
  }

  private mapDetails(details: PokemonDetail[]): Pokemon[] {
    return details.map(detail => ({
      id: detail.id,
      name: this.capitalize(detail.name),
      image: artworkOf(detail),
      types: detail.types.map(t => t.type.name)
    }));
  }

  private capitalize(name: string): string {
    return name.charAt(0).toUpperCase() + name.slice(1);
  }
}
