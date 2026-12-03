/**
 * Studienkolleg data from the register of the consortium of German Studienkollegs
 * (https://www.studienkollegs.de/Studienkollegs.html), checked 3 Dec 2026.
 * Course letters: T tech/science, M medicine/bio, W economics/social, G humanities, S languages;
 * TI / WW / SW are the university-of-applied-sciences versions.
 */

export interface Studienkolleg {
  id: string;
  name: string;
  city: string;
  courses: string[];
  /** "state" = staatlich (no tuition); "recognised" = staatlich anerkannt (privately run, usually charges fees). */
  status: "state" | "recognised";
  url: string;
}

export interface University {
  id: string;
  name: string;
  city: string;
  state: string;
  type: "uni" | "haw";
  /** Studienkolleg run at or for this institution; null when the state has none listed. */
  studienkolleg: string | null;
  url: string;
}

export const STUDIENKOLLEGS: Studienkolleg[] = [
  { id: "heidelberg", name: "Studienkolleg Universität Heidelberg", city: "Heidelberg", courses: ["M", "T", "W", "G", "S"], status: "state", url: "https://www.isz.uni-heidelberg.de/d_kurse_sk.html" },
  { id: "kit", name: "Studienkolleg des KIT", city: "Karlsruhe", courses: ["T"], status: "state", url: "https://www.stk.kit.edu" },
  { id: "konstanz", name: "Studienkolleg HTWG Konstanz", city: "Konstanz", courses: ["T", "W"], status: "state", url: "https://www.htwg-konstanz.de" },
  { id: "muenchen", name: "Studienkolleg bei den Universitäten des Freistaates Bayern", city: "München", courses: ["M", "T", "W", "G"], status: "state", url: "https://www.studienkolleg-muenchen.de" },
  { id: "coburg", name: "Studienkolleg bei den Fachhochschulen des Freistaates Bayern", city: "Coburg", courses: ["TI", "WW"], status: "state", url: "https://www.studienkolleg-coburg.de/" },
  { id: "tuberlin", name: "Studienkolleg an der TU Berlin", city: "Berlin", courses: ["T", "TI", "WW", "W"], status: "state", url: "https://www.studienkolleg.tu-berlin.de" },
  { id: "fuberlin", name: "Studienkolleg an der FU Berlin", city: "Berlin", courses: ["T", "M", "W", "G", "S"], status: "state", url: "https://www.fu-berlin.de/studienkolleg" },
  { id: "hamburg", name: "Studienkolleg Hamburg", city: "Hamburg", courses: ["M", "T", "W", "G"], status: "state", url: "https://www.studienkolleg-hamburg.de" },
  { id: "frankfurt", name: "Studienkolleg an der Goethe-Universität", city: "Frankfurt am Main", courses: ["M", "T", "W", "G"], status: "state", url: "https://www.isz.uni-frankfurt.de" },
  { id: "darmstadt", name: "Studienkolleg an der TU Darmstadt", city: "Darmstadt", courses: ["T", "G"], status: "state", url: "https://www.stk.tu-darmstadt.de" },
  { id: "kassel", name: "Studienkolleg an der Universität Kassel", city: "Kassel", courses: ["T", "W"], status: "state", url: "https://www.uni-kassel.de/einrichtung/studienkolleg" },
  { id: "marburg", name: "Studienkolleg Mittelhessen (Marburg)", city: "Marburg", courses: ["M", "T", "W", "G"], status: "state", url: "https://www.uni-marburg.de/studienkolleg" },
  { id: "wismar", name: "Studienkolleg an der Hochschule Wismar", city: "Wismar", courses: ["TI", "W", "WW"], status: "state", url: "https://www.hs-wismar.de/international/aus-dem-ausland/studienkolleg/" },
  { id: "hannover", name: "Niedersächsisches Studienkolleg Hannover", city: "Hannover", courses: ["G", "M", "T", "W"], status: "state", url: "https://www.stk.uni-hannover.de" },
  { id: "mainz", name: "Studienkolleg der Johannes Gutenberg-Universität", city: "Mainz", courses: ["M", "T", "W", "G", "S"], status: "state", url: "https://www.issk.uni-mainz.de/studienkolleg/" },
  { id: "kaiserslautern", name: "Internationales Studienkolleg HS Kaiserslautern", city: "Kaiserslautern", courses: ["TI", "T", "WW", "W"], status: "state", url: "https://www.hs-kl.de/internationales-studienkolleg" },
  { id: "tudias", name: "TUDIAS Studienkolleg TU Dresden", city: "Dresden", courses: ["M", "T", "W"], status: "recognised", url: "https://www.tudias.de" },
  { id: "leipzig", name: "Studienkolleg Sachsen (Universität Leipzig)", city: "Leipzig", courses: ["M", "T", "W", "G", "S"], status: "state", url: "https://www.uni-leipzig.de/stksachs" },
  { id: "zittau", name: "Studienkolleg Hochschule Zittau/Görlitz", city: "Zittau", courses: ["TI", "WW"], status: "state", url: "https://www.studienkolleg.hszg.de/" },
  { id: "halle", name: "Studienkolleg Martin-Luther-Universität Halle-Wittenberg", city: "Halle", courses: ["M", "T", "W", "G", "S"], status: "state", url: "https://www.studienkolleg.uni-halle.de" },
  { id: "anhalt", name: "Landesstudienkolleg Sachsen-Anhalt (HS Anhalt)", city: "Köthen", courses: ["T", "W", "G"], status: "state", url: "https://www.hs-anhalt.de/studienkolleg" },
  { id: "kiel", name: "Studienkolleg an der FH Kiel", city: "Kiel", courses: ["TI", "SW", "WW"], status: "state", url: "https://www.fh-kiel.de/studium/studieninteressierte/studienkolleg/" },
  { id: "nordhausen", name: "Staatliches Studienkolleg Nordhausen", city: "Nordhausen", courses: ["M", "T", "W", "G", "SW"], status: "state", url: "https://www.hs-nordhausen.de/international/staatliches-studienkolleg/" },
];

export const UNIVERSITIES: University[] = [
  { id: "tum", name: "Technical University of Munich", city: "München", state: "Bayern", type: "uni", studienkolleg: "muenchen", url: "https://www.tum.de/en/studies/application" },
  { id: "lmu", name: "LMU Munich", city: "München", state: "Bayern", type: "uni", studienkolleg: "muenchen", url: "https://www.lmu.de/en/study/" },
  { id: "kit", name: "Karlsruhe Institute of Technology", city: "Karlsruhe", state: "Baden-Württemberg", type: "uni", studienkolleg: "kit", url: "https://www.kit.edu/english/" },
  { id: "heidelberg", name: "Heidelberg University", city: "Heidelberg", state: "Baden-Württemberg", type: "uni", studienkolleg: "heidelberg", url: "https://www.uni-heidelberg.de/en/study" },
  { id: "tuberlin", name: "TU Berlin", city: "Berlin", state: "Berlin", type: "uni", studienkolleg: "tuberlin", url: "https://www.tu.berlin/en/studying" },
  { id: "fuberlin", name: "Freie Universität Berlin", city: "Berlin", state: "Berlin", type: "uni", studienkolleg: "fuberlin", url: "https://www.fu-berlin.de/en/studium/" },
  { id: "hamburg", name: "Universität Hamburg", city: "Hamburg", state: "Hamburg", type: "uni", studienkolleg: "hamburg", url: "https://www.uni-hamburg.de/en/studium.html" },
  { id: "darmstadt", name: "TU Darmstadt", city: "Darmstadt", state: "Hessen", type: "uni", studienkolleg: "darmstadt", url: "https://www.tu-darmstadt.de/studying/" },
  { id: "frankfurt", name: "Goethe University Frankfurt", city: "Frankfurt am Main", state: "Hessen", type: "uni", studienkolleg: "frankfurt", url: "https://www.uni-frankfurt.de/en" },
  { id: "kassel", name: "University of Kassel", city: "Kassel", state: "Hessen", type: "uni", studienkolleg: "kassel", url: "https://www.uni-kassel.de/uni/en/" },
  { id: "hannover", name: "Leibniz University Hannover", city: "Hannover", state: "Niedersachsen", type: "uni", studienkolleg: "hannover", url: "https://www.uni-hannover.de/en/studium/" },
  { id: "mainz", name: "Johannes Gutenberg University Mainz", city: "Mainz", state: "Rheinland-Pfalz", type: "uni", studienkolleg: "mainz", url: "https://www.uni-mainz.de/en/" },
  { id: "tud", name: "TU Dresden", city: "Dresden", state: "Sachsen", type: "uni", studienkolleg: "tudias", url: "https://tu-dresden.de/studium" },
  { id: "leipzig", name: "Leipzig University", city: "Leipzig", state: "Sachsen", type: "uni", studienkolleg: "leipzig", url: "https://www.uni-leipzig.de/en/studies" },
  { id: "halle", name: "Martin Luther University Halle-Wittenberg", city: "Halle", state: "Sachsen-Anhalt", type: "uni", studienkolleg: "halle", url: "https://www.uni-halle.de/?lang=en" },
  { id: "rwth", name: "RWTH Aachen University", city: "Aachen", state: "Nordrhein-Westfalen", type: "uni", studienkolleg: null, url: "https://www.rwth-aachen.de/go/id/a/?lidx=1" },
  { id: "bremen", name: "University of Bremen", city: "Bremen", state: "Bremen", type: "uni", studienkolleg: null, url: "https://www.uni-bremen.de/en/" },
  { id: "saarland", name: "Saarland University", city: "Saarbrücken", state: "Saarland", type: "uni", studienkolleg: null, url: "https://www.uni-saarland.de/en/" },
  { id: "htwg", name: "HTWG Konstanz", city: "Konstanz", state: "Baden-Württemberg", type: "haw", studienkolleg: "konstanz", url: "https://www.htwg-konstanz.de/en/" },
  { id: "coburg", name: "Hochschule Coburg (and other Bavarian HAWs)", city: "Coburg", state: "Bayern", type: "haw", studienkolleg: "coburg", url: "https://www.hs-coburg.de/en/" },
  { id: "hskl", name: "Hochschule Kaiserslautern", city: "Kaiserslautern", state: "Rheinland-Pfalz", type: "haw", studienkolleg: "kaiserslautern", url: "https://www.hs-kl.de/en/" },
  { id: "wismar", name: "Hochschule Wismar", city: "Wismar", state: "Mecklenburg-Vorpommern", type: "haw", studienkolleg: "wismar", url: "https://www.hs-wismar.de/en/" },
  { id: "zittau", name: "Hochschule Zittau/Görlitz", city: "Zittau", state: "Sachsen", type: "haw", studienkolleg: "zittau", url: "https://www.hszg.de/en/" },
  { id: "anhalt", name: "Hochschule Anhalt", city: "Köthen", state: "Sachsen-Anhalt", type: "haw", studienkolleg: "anhalt", url: "https://www.hs-anhalt.de/en/" },
  { id: "fhkiel", name: "Fachhochschule Kiel", city: "Kiel", state: "Schleswig-Holstein", type: "haw", studienkolleg: "kiel", url: "https://www.fh-kiel.de/en/" },
  { id: "nordhausen", name: "Hochschule Nordhausen", city: "Nordhausen", state: "Thüringen", type: "haw", studienkolleg: "nordhausen", url: "https://www.hs-nordhausen.de/en/" },
];

export const studienkollegById = (id: string) => STUDIENKOLLEGS.find((s) => s.id === id);
