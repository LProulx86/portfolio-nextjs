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
  status: "Portfolio en construction.",
};

export const work: typeof english.work = {
  empty: "Aucune étude de cas n’est publiée pour l’instant.",
};

export const placeholderPage: typeof english.placeholderPage = {
  text: "Cette page est en construction.",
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
