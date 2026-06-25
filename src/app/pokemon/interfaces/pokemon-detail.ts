export interface PokemonDetail {
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number;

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
    front_default: string;
    back_default: string;
    front_shiny: string;
    other: {
      'official-artwork': {
        front_default: string;
      };
    };
  };
}