export interface PokemonDetail {
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number | null;

  types: { type: { name: string } }[];

  abilities: {
    ability: { name: string };
    is_hidden: boolean;
  }[];

  stats: {
    base_stat: number;
    stat: { name: string };
  }[];

  sprites: {
    front_default: string | null;
    back_default: string | null;
    front_shiny: string | null;
    other?: {
      'official-artwork'?: {
        front_default: string | null;
      };
    };
  };
}

export function artworkOf(pokemon: PokemonDetail): string | null {
  return pokemon.sprites.other?.['official-artwork']?.front_default ?? pokemon.sprites.front_default;
}
