export {
  BASE_POKEMON,
  REGIONAL_FORMS,
  POKEMON_LIST,
} from "./generatedPokemon";


export function getPokemonById(
  pokemonId,
  pokemonList
) {
  const id =
    String(
      pokemonId ||
      ""
    )
      .trim()
      .toLowerCase();


  if (!id) {
    return null;
  }


  const list =
    pokemonList ||
    [];


  return (
    list.find(
      (pokemon) =>
        pokemon.id ===
        id
    ) ||
    null
  );
}


export function formatPokemonLabel(
  pokemon
) {
  if (!pokemon) {
    return "";
  }


  const dex =
    String(
      pokemon.nationalDexNumber
    ).padStart(
      4,
      "0"
    );


  const form =
    pokemon.formName
      ? ` — ${pokemon.formName} Form`
      : "";


  return (
    `#${dex} ${pokemon.englishName}${form}`
  );
}