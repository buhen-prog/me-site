/* MedDeck DZ — data root.
   Each cours file calls window.COURS_DATA.cours.push({...}).
   Exams call window.COURS_DATA.exams.push({...}).
   Adding a cours = create site/data/Cxx.js + one <script> tag in index.html. */
window.COURS_DATA = {
  meta: {
    titre: "Médecine légale & droit médical",
    module: "Médecine légale · Droit médical",
    faculte: "Université Amar Telidji — Laghouat",
    annee: "6e année médecine · 2023-2024",
    enseignant: "Pr. Benyagoub",
    langue: "fr",
    updated: "2026-12-12",
    demo: false
  },
  modules: [
    {
      id: "medecine-legale",
      titre: "Médecine légale & droit médical",
      sousTitre: "6e année médecine · Laghouat",
      description: "17 cours, 494 cartes, 200+ questions et 2 examens corrigés. Tout le programme, hors ligne.",
      couleur: "#14b8a6",
      icone: "scales"
    }
  ],
  cours: [],
  exams: []
};
