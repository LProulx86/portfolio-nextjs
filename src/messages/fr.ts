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

export const fallback: typeof english.fallback = {
  label: "Non traduit",
  text: "Certains textes ne sont pas encore traduits, et s’affichent en anglais.",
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
