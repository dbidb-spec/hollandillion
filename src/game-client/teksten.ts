const FOUTEN: Record<string, string> = {
  name: "Kies een naam van 2 tot 16 letters, cijfers of spaties.",
  code: "Een kamercode bestaat uit 4 letters.",
  network: "Geen verbinding met de server. Probeer het opnieuw.",
  notfound: "Deze kamer bestaat niet (meer).",
  full: "Deze kamer is vol.",
  host: "Alleen de host mag dit doen.",
  weinig: "Je hebt minstens 2 spelers nodig. Voeg eventueel een bot toe.",
  nietnu: "Dat kan nu niet.",
  beurt: "Je bent niet (meer) aan de beurt.",
  fout: "Dat antwoord kennen we niet. Probeer iets anders!",
  gebruikt: "Dat is al genoemd!",
};
export const foutTekst = (code: string) => FOUTEN[code] ?? "Er ging iets mis.";
