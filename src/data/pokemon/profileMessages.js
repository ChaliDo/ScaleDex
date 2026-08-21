export const MISSING_FAVORITE_FIGURE_MESSAGES = {
  tr: [
    {
      title:
        "Henüz figürü yok. Bandai yine kişisel aldı galiba.",

      description:
        "Favori Pokémon'un Scale World sahnesine henüz davet edilmemiş.",
    },

    {
      title:
        "Figürü hâlâ yok. Çok yazık. Gerçekten çok yazık.",

      description:
        "Şimdilik hayal gücümüzle idare ediyoruz.",
    },

    {
      title:
        "Scale World figürü bulunamadı. Adalet yerini bulmadı.",

      description:
        "Favorin katalogda yerini bekliyor. Sabır testine hoş geldin.",
    },

    {
      title:
        "Bandai bu Pokémon'u görmezden gelmeye devam ediyor.",

      description:
        "Biz yine de favorinin kim olduğunu unutmadık.",
    },
  ],

  en: [
    {
      title:
        "Still no figure. Bandai may have taken this personally.",

      description:
        "Your favorite Pokémon has not been invited to the Scale World stage yet.",
    },

    {
      title:
        "Still no figure. Tragic. Truly tragic.",

      description:
        "For now, imagination will have to do the heavy lifting.",
    },

    {
      title:
        "No Scale World figure found. Justice has not been served.",

      description:
        "Your favorite is still waiting for a place in the catalogue.",
    },

    {
      title:
        "Bandai continues to ignore this Pokémon.",

      description:
        "At least ScaleDex remembers who your favorite is.",
    },
  ],
};


export function getMissingFavoriteFigureMessage(
  language,
  pokemonId = ""
) {
  const normalizedLanguage =
    language === "tr"
      ? "tr"
      : "en";


  const messages =
    MISSING_FAVORITE_FIGURE_MESSAGES[
      normalizedLanguage
    ];


  /*
   * Pokémon ID üzerinden sabit bir mesaj seçiyoruz.
   * Böylece her render'da mesaj değişmez.
   */

  const seed =
    String(
      pokemonId || ""
    )
      .split("")
      .reduce(
        (
          total,
          character
        ) =>
          total +
          character.charCodeAt(
            0
          ),
        0
      );


  return messages[
    seed %
    messages.length
  ];
}