/** De vier werelden: teksten die per wereld verschillen. Kleuren staan in styles.css, tekeningen in components/werelden.tsx. */
export const THEMAS = ["nederland", "games", "film", "muziek"] as const;
export type Thema = (typeof THEMAS)[number];
export const isThema = (t: unknown): t is Thema => THEMAS.includes(t as Thema);

export type ThemaInfo = {
  naam: string; pitch: string;
  /** Het voorwerp dat rondgaat, met lidwoord. */
  ding: string; mis: string; leven: string; levens: string; doorgeven: string;
  dag: string; dagUitleg: string; dagKnop: string;
  soorten: Record<1 | 2 | 3, { naam: string; teken: string }>;
  einde: [string, string, string, string, string];
  winst: string;
};

export const THEMA: Record<Thema, ThemaInfo> = {
  nederland: {
    naam: "Nederland", pitch: "Van stroopwafels tot provincies: alles wat elke Nederlander zou moeten weten.",
    ding: "de ketel", mis: "De ketel kookte over bij", leven: "biertje", levens: "biertjes", doorgeven: "voordat hij overkookt",
    dag: "Het Dagtreksel", dagUitleg: "Hoe zeldzamer je antwoord, hoe meer lichtjes er aangaan op de gracht.", dagKnop: "Speel de gracht van vandaag",
    soorten: { 1: { naam: "Doe maar gewoon", teken: "🟡" }, 2: { naam: "Lekker bezig", teken: "🟠" }, 3: { naam: "Koninklijk", teken: "👑" } },
    einde: ["Oranje boven!", "Een lintje waard", "Lekker gewerkt", "Doe maar gewoon", "Helaas pindakaas"], winst: "Oranje boven",
  },
  games: {
    naam: "Games", pitch: "Van Pac-Man tot Elden Ring: personages, consoles, studio's en alles waar je te lang voor opbleef.",
    ding: "de spelcomputer", mis: "Oververhit! De spelcomputer smolt bij", leven: "batterij", levens: "batterijen", doorgeven: "voordat hij oververhit raakt",
    dag: "De Dagquest", dagUitleg: "Hoe zeldzamer je antwoord, hoe hoger de score op de speelkast.", dagKnop: "Start de quest van vandaag",
    soorten: { 1: { naam: "Tutorial", teken: "🟩" }, 2: { naam: "Level up", teken: "🟦" }, 3: { naam: "Eindbaas", teken: "👾" } },
    einde: ["Perfecte run!", "Eindbaas verslagen", "Checkpoint gehaald", "Nog in de tutorial", "Game over"], winst: "Nieuwe highscore",
  },
  film: {
    naam: "Films & series", pitch: "Van kaskrakers tot cultfilms: acteurs, regisseurs, schurken en series om te bingen.",
    ding: "de popcornpan", mis: "Plof! De popcornpan ontplofte bij", leven: "bioscoopkaartje", levens: "bioscoopkaartjes", doorgeven: "voordat hij ontploft",
    dag: "De Dagvoorstelling", dagUitleg: "Hoe zeldzamer je antwoord, hoe meer sterren op het doek.", dagKnop: "Naar de voorstelling van vandaag",
    soorten: { 1: { naam: "Kaskraker", teken: "🎟️" }, 2: { naam: "Publieksprijs", teken: "🍿" }, 3: { naam: "Cultklassieker", teken: "🌟" } },
    einde: ["Staande ovatie!", "Prijswinnaar", "Goede recensies", "Bijrol", "Uitgefloten"], winst: "De hoofdprijs is binnen",
  },
  muziek: {
    naam: "Muziek", pitch: "Van ABBA tot gabber: artiesten, hits, festivals en genres. Volume op tien.",
    ding: "de versterker", mis: "Kortsluiting! De versterker brandde door bij", leven: "plectrum", levens: "plectrums", doorgeven: "voordat hij doorbrandt",
    dag: "De Dagsingle", dagUitleg: "Hoe zeldzamer je antwoord, hoe harder de meters uitslaan.", dagKnop: "Draai de single van vandaag",
    soorten: { 1: { naam: "Radiohit", teken: "📻" }, 2: { naam: "Albumtrack", teken: "💿" }, 3: { naam: "Verborgen parel", teken: "💎" } },
    einde: ["Uitverkocht stadion!", "Gouden plaat", "Hoog in de hitlijst", "Garageband", "Vals gezongen"], winst: "Nummer één",
  },
};
