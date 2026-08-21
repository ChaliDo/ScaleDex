import {
  mkdir,
  writeFile,
} from "node:fs/promises";

import {
  dirname,
  resolve,
} from "node:path";

import {
  fileURLToPath,
} from "node:url";


const __filename =
  fileURLToPath(
    import.meta.url
  );

const __dirname =
  dirname(
    __filename
  );


const API =
  "https://pokeapi.co/api/v2";


const OUTPUT_FILE =
  resolve(
    __dirname,
    "../src/data/pokemon/generatedPokemon.js"
  );


/*
 * PokéAPI isimlerinden düzgün
 * İngilizce görünen isim üretirken
 * özel yazım isteyen Pokémonlar.
 */
const SPECIAL_NAMES = {
  "farfetchd":
    "Farfetch'd",

  "sirfetchd":
    "Sirfetch'd",

  "mr-mime":
    "Mr. Mime",

  "mr-rime":
    "Mr. Rime",

  "mime-jr":
    "Mime Jr.",

  "type-null":
    "Type: Null",

  "nidoran-f":
    "Nidoran♀",

  "nidoran-m":
    "Nidoran♂",

  "ho-oh":
    "Ho-Oh",

  "porygon-z":
    "Porygon-Z",

  "jangmo-o":
    "Jangmo-o",

  "hakamo-o":
    "Hakamo-o",

  "kommo-o":
    "Kommo-o",

  "wo-chien":
    "Wo-Chien",

  "chien-pao":
    "Chien-Pao",

  "ting-lu":
    "Ting-Lu",

  "chi-yu":
    "Chi-Yu",
};


/*
 * Sadece kalıcı regional formlar.
 *
 * Mega, Gigantamax, Dynamax,
 * Tera ve geçici savaş formları
 * bu listeye girmez.
 */
const REGIONAL_SUFFIXES = [
  "alola",
  "galar",
  "hisui",
  "paldea",
];


const REGION_LABELS = {
  alola:
    "Alolan",

  galar:
    "Galarian",

  hisui:
    "Hisuian",

  paldea:
    "Paldean",
};


/*
 * Paldean Tauros üç ayrı breed
 * olarak tutulduğu için özel olarak
 * destekliyoruz.
 */
const PALDEAN_TAUROS = {
  "tauros-paldea-combat-breed": {
    formName:
      "Paldean Combat Breed",

    regionalForm:
      "paldea",
  },

  "tauros-paldea-blaze-breed": {
    formName:
      "Paldean Blaze Breed",

    regionalForm:
      "paldea",
  },

  "tauros-paldea-aqua-breed": {
    formName:
      "Paldean Aqua Breed",

    regionalForm:
      "paldea",
  },
};


async function fetchJson(
  url
) {
  const response =
    await fetch(
      url
    );


  if (!response.ok) {
    throw new Error(
      `Request failed: ${response.status} ${url}`
    );
  }


  return response.json();
}


function titleCasePokemonName(
  name
) {
  if (
    SPECIAL_NAMES[
      name
    ]
  ) {
    return SPECIAL_NAMES[
      name
    ];
  }


  return String(
    name || ""
  )
    .split("-")
    .map(
      (part) =>
        part
          ? (
              part
                .charAt(0)
                .toUpperCase() +
              part.slice(1)
            )
          : ""
    )
    .join(" ");
}


function getRegionalInfo(
  pokemonName
) {
  if (
    PALDEAN_TAUROS[
      pokemonName
    ]
  ) {
    return PALDEAN_TAUROS[
      pokemonName
    ];
  }


  for (
    const region of
      REGIONAL_SUFFIXES
  ) {
    const suffix =
      `-${region}`;


    if (
      pokemonName.endsWith(
        suffix
      )
    ) {
      return {
        regionalForm:
          region,

        formName:
          REGION_LABELS[
            region
          ],
      };
    }
  }


  return null;
}


function getBaseSpeciesNameFromRegional(
  pokemonName,
  regionalInfo
) {
  if (
    pokemonName.startsWith(
      "tauros-paldea-"
    )
  ) {
    return "tauros";
  }


  const region =
    regionalInfo
      .regionalForm;


  return pokemonName.replace(
    new RegExp(
      `-${region}$`
    ),
    ""
  );
}


async function main() {
  console.log(
    "Fetching Pokémon species..."
  );


  const speciesResponse =
    await fetchJson(
      `${API}/pokemon-species?limit=3000`
    );


  const basePokemon =
    speciesResponse.results.map(
      (
        species,
        index
      ) => {
        const nationalDexNumber =
          index + 1;


        return {
          id:
            species.name,

          nationalDexNumber,

          englishName:
            titleCasePokemonName(
              species.name
            ),

          formName:
            "",

          regionalForm:
            null,
        };
      }
    );


  /*
   * species list Dex sırasındadır,
   * ancak map ayrıca regional formun
   * National Dex numarasını bulmamızı
   * sağlar.
   */
  const dexBySpeciesName =
    new Map(
      basePokemon.map(
        (pokemon) => [
          pokemon.id,
          pokemon.nationalDexNumber,
        ]
      )
    );


  console.log(
    "Fetching Pokémon forms..."
  );


  const pokemonResponse =
    await fetchJson(
      `${API}/pokemon?limit=10000`
    );


  const regionalForms =
    [];


  for (
    const pokemon of
      pokemonResponse.results
  ) {
    const regionalInfo =
      getRegionalInfo(
        pokemon.name
      );


    if (!regionalInfo) {
      continue;
    }


    const baseSpeciesName =
      getBaseSpeciesNameFromRegional(
        pokemon.name,
        regionalInfo
      );


    const nationalDexNumber =
      dexBySpeciesName.get(
        baseSpeciesName
      );


    if (!nationalDexNumber) {
      console.warn(
        "Could not resolve regional form:",
        pokemon.name
      );

      continue;
    }


    regionalForms.push({
      id:
        pokemon.name,

      nationalDexNumber,

      englishName:
        titleCasePokemonName(
          baseSpeciesName
        ),

      formName:
        regionalInfo
          .formName,

      regionalForm:
        regionalInfo
          .regionalForm,
    });
  }


  regionalForms.sort(
    (
      a,
      b
    ) => {
      if (
        a.nationalDexNumber !==
        b.nationalDexNumber
      ) {
        return (
          a.nationalDexNumber -
          b.nationalDexNumber
        );
      }


      return a.id.localeCompare(
        b.id
      );
    }
  );


  const allPokemon = [
    ...basePokemon,
    ...regionalForms,
  ];


  const generated =
`/*
 * AUTO-GENERATED FILE.
 *
 * Do not edit this file manually.
 *
 * Regenerate with:
 * node scripts/generatePokemonData.mjs
 */

export const BASE_POKEMON =
${JSON.stringify(
  basePokemon,
  null,
  2
)};


export const REGIONAL_FORMS =
${JSON.stringify(
  regionalForms,
  null,
  2
)};


export const POKEMON_LIST =
${JSON.stringify(
  allPokemon,
  null,
  2
)};
`;


  await mkdir(
    dirname(
      OUTPUT_FILE
    ),
    {
      recursive:
        true,
    }
  );


  await writeFile(
    OUTPUT_FILE,
    generated,
    "utf8"
  );


  console.log(
    `Done.`
  );


  console.log(
    `Base Pokémon: ${basePokemon.length}`
  );


  console.log(
    `Regional forms: ${regionalForms.length}`
  );


  console.log(
    `Total favorite choices: ${allPokemon.length}`
  );


  console.log(
    `Written to: ${OUTPUT_FILE}`
  );
}


main().catch(
  (error) => {
    console.error(
      error
    );

    process.exitCode =
      1;
  }
);