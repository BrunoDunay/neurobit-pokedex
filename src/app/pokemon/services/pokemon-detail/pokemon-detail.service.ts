import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay } from 'rxjs';
import { PokemonDetail } from '../../interfaces/pokemon-detail';

@Injectable({
  providedIn: 'root'
})
export class PokemonDetailService {

  private baseUrl = 'https://pokeapi.co/api/v2/pokemon';
  private cache = new Map<number, Observable<PokemonDetail>>();

  constructor(private http: HttpClient) {}

  getPokemonById(id: number): Observable<PokemonDetail> {
    let request = this.cache.get(id);

    if (!request) {
      request = this.http.get<PokemonDetail>(`${this.baseUrl}/${id}`).pipe(shareReplay(1));
      this.cache.set(id, request);
    }

    return request;
  }
}
