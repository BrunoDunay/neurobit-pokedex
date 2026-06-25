import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map, switchMap } from 'rxjs';
import { Pokemon } from '../../interfaces/pokemon';

interface PokemonListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: { name: string; url: string }[];
}

interface TypeResponse {
  pokemon: { pokemon: { name: string; url: string } }[];
}

export interface PaginatedPokemons {
  pokemons: Pokemon[];
  count: number;
  next: string | null;
  previous: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class PokemonListService {

  private baseUrl = 'https://pokeapi.co/api/v2/pokemon';
  private typeUrl = 'https://pokeapi.co/api/v2/type';

  constructor(private http: HttpClient) {}

  getPokemons(limit = 20, offset = 0): Observable<PaginatedPokemons> {
    return this.http
      .get<PokemonListResponse>(`${this.baseUrl}?limit=${limit}&offset=${offset}`)
      .pipe(
        switchMap(response => {
          const detailRequests = response.results.map(item =>
            this.http.get<any>(item.url)
          );

          return forkJoin(detailRequests).pipe(
            map(details => ({
              count: response.count,
              next: response.next,
              previous: response.previous,
              pokemons: this.mapDetails(details)
            }))
          );
        })
      );
  }

  getPokemonRefsByType(type: string): Observable<{ name: string; url: string }[]> {
    return this.http.get<TypeResponse>(`${this.typeUrl}/${type}`).pipe(
      map(response => response.pokemon.map(p => p.pokemon))
    );
  }

  getDetailsForRefs(refs: { name: string; url: string }[]): Observable<Pokemon[]> {
    if (refs.length === 0) {
      return new Observable<Pokemon[]>(subscriber => {
        subscriber.next([]);
        subscriber.complete();
      });
    }

    const detailRequests = refs.map(ref => this.http.get<any>(ref.url));
    return forkJoin(detailRequests).pipe(map(details => this.mapDetails(details)));
  }

  private mapDetails(details: any[]): Pokemon[] {
    return details.map(detail => ({
      id: detail.id,
      name: this.capitalize(detail.name),
      image: detail.sprites.front_default,
      types: detail.types.map((t: any) => t.type.name)
    }));
  }

  private capitalize(name: string): string {
    return name.charAt(0).toUpperCase() + name.slice(1);
  }
}