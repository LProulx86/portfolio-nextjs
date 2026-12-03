import type * as english from "./en";

export const site: typeof english.site = {
  skip: "Aller au contenu",
};

export const navigation: typeof english.navigation = {
  label: "Principale",
  languages: "Langue",
  work: "Projets",
  about: "À propos",
  contact: "Contact",
  menu: "Menu",
  close: "Fermer",
};

export const footer: typeof english.footer = {
  github: "GitHub",
  linkedin: "LinkedIn",
  email: "Courriel",
  source: "Code source sur GitHub",
  code: "Code MIT",
  content: "contenu tous droits réservés",
};

export const home: typeof english.home = {
  metaTitle: "Développeur full-stack",
  metaDescription:
    "{name}, développeur full-stack à {location}. Études de cas sur des plateformes d’apprentissage, de l’interface à la base de données.",
  headline:
    "Je construis des plateformes d’apprentissage, <accent>de l’interface à la base de données.</accent>",
  location: "Basé à {location}",
  intro:
    "Développeur full-stack sur des produits d’apprentissage en ligne. Vue.js et Angular à l’avant, Java, PHP et SQL à l’arrière. Ce site en Next.js est le portfolio de mes expériences antérieures.",
  links: "Me trouver",
  github: "GitHub",
  linkedin: "LinkedIn",
  cv: "CV (PDF)",
  email: "Courriel",
};

export const caseStudies: typeof english.caseStudies = {
  heading: "Études de cas",
  count: "{count, plural, one {# projet} other {# projets}}",
  empty: "Aucune étude de cas n’est publiée pour l’instant.",
  team: "{size, select, exact {équipe de {max}} other {équipe de {min} à {max}}}",
};

export const caseStudy: typeof english.caseStudy = {
  position: "Étude de cas {number} / {total}",
  details: "Détails",
  period: "Période",
  periodRange: "{start} à {end}",
  periodOngoing: "{start}, en cours",
  team: "Équipe",
  teamSize:
    "{size, select, exact {Équipe de {max}} other {{min} à {max} développeurs}}",
  role: "Mon rôle",
  stack: "Technologies",
  contents: "Sommaire",
  problem: "Problème",
  myRole: "Rôle",
  choices: "Choix techniques",
  result: "Résultat",
  anonymizedLabel: "Anonymisé",
  anonymizedText:
    "Les détails du client sont volontairement généraux. Les diagrammes montrent la structure du travail, pas le système du client.",
  openFigure: "Ouvrir l’image en grand",
  otherCaseStudies: "Autres études de cas",
  previous: "Précédent",
  next: "Suivant",
};

export const work: typeof english.work = {
  intro:
    "Des études de cas tirées de mon travail récent : le problème, mon rôle, les choix techniques et le résultat.",
};

export const fallback: typeof english.fallback = {
  label: "Non traduit",
  text: "Certains textes ne sont pas encore traduits, et s’affichent en anglais.",
};

export const about: typeof english.about = {
  lead: "Développeur full-stack sur des produits d’apprentissage en ligne, de l’interface à la base de données.",
  paragraphs: [
    "Je travaille sur des produits d’apprentissage en ligne. Je mène habituellement une fonctionnalité de l’interface jusqu’à la base de données : l’écran en Vue.js ou en Angular, le service en Java ou en PHP derrière, puis le schéma et les requêtes SQL.",
    "J’aime le travail qui reste facile à modifier : des noms clairs, de petites fonctions, des tests là où ils sont utiles et des décisions écrites.",
    "Ce site est mon travail en Next.js. Je l’ai construit pour présenter mes projets antérieurs, en anglais et en français.",
  ],
  skills: "Compétences",
  skillGroups: [
    {
      name: "Langages",
      skills: ["Java", "PHP", "TypeScript", "JavaScript", "SQL"],
    },
    {
      name: "Interface",
      skills: ["Vue.js", "Angular", "React", "HTML", "CSS"],
    },
    {
      name: "Serveur",
      skills: ["API REST", "Bases de données relationnelles"],
    },
    {
      name: "Façons de travailler",
      skills: ["Revue de code", "Tests automatisés", "Git"],
    },
  ],
};

export const notFound: typeof english.notFound = {
  title: "Page introuvable",
  text: "Cette page n’existe pas ou a été déplacée.",
  home: "Aller à l’accueil",
};

export const error: typeof english.error = {
  title: "Une erreur est survenue",
  text: "Veuillez réessayer dans un instant.",
  reference: "Référence :",
  retry: "Réessayer",
};
