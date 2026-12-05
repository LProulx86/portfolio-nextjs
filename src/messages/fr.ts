import type * as english from "./en";

export const site: typeof english.site = {
  skip: "Aller au contenu",
  newTab: "s’ouvre dans un nouvel onglet",
};

export const navigation: typeof english.navigation = {
  label: "Principale",
  home: "Accueil",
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
    "Développeur full-stack depuis 2022, récemment sur des plateformes d’apprentissage. Vue.js et Angular côté client, Java, PHP et SQL côté serveur. Ce site est mon projet en Next.js.",
  links: "Me trouver",
  github: "GitHub",
  linkedin: "LinkedIn",
  email: "Courriel",
};

export const cv: typeof english.cv = {
  label: "CV (PDF)",
  labelInEnglish: "CV (PDF, en anglais)",
  updated: "mis à jour en {date}",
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
    "Des études de cas tirées de mon travail récent : le problème, mon rôle, les choix techniques et le résultat.",
};

export const fallback: typeof english.fallback = {
  label: "Non traduit",
  text: "Certains textes ne sont pas encore traduits, et s’affichent en anglais.",
};

export const about: typeof english.about = {
  lead: "Développeur full-stack à Québec depuis 2022. Je mène des fonctionnalités de l’analyse à la mise en production, dans de petites équipes agiles.",
  paragraphs: [
    "Je suis développeur principal chez Ciao, une firme de services-conseils, où j’ai travaillé sur Brio pour l’Université Laval et dirigé un projet avec une équipe de 3 à 5 développeurs. Auparavant, j’ai refait les interfaces d’administration de Praxar, une plateforme d’apprentissage, et passé deux ans chez nventive sur des applications mobiles et web en C# et .NET, dont un module cartographique en code source ouvert.",
    "Je prends en charge une fonctionnalité de l’analyse jusqu’à la mise en production. Je la définis avec les designers, les responsables de produit et les personnes qui vont l’utiliser, je la développe de bout en bout, je la teste et j’en rédige la documentation. Ma formation en photographie se reflète dans mon regard sur la mise en page.",
    "Ce site est mon projet en Next.js : je l’ai construit seul pour présenter mes réalisations, en anglais et en français. Côté interface, mon expérience professionnelle est en Vue.js et en Angular.",
  ],
  skills: "Compétences",
  skillGroups: [
    {
      name: "Langages",
      skills: [
        "TypeScript",
        "JavaScript",
        "Java",
        "PHP",
        "SQL",
        "C#",
        "Python",
        "HTML",
        "CSS",
        "SCSS",
      ],
    },
    {
      name: "Interface",
      skills: [
        "Vue.js",
        "Vuetify",
        "Angular",
        "Uno Platform",
        "Mises en page adaptatives",
      ],
    },
    {
      name: "Serveur et API",
      skills: ["Node.js", "Express", "REST", "WebSockets", "Hibernate", ".NET"],
    },
    {
      name: "Données",
      skills: ["Oracle", "MongoDB", "Firebase", "OpenSearch"],
    },
    {
      name: "Infonuagique et outils",
      skills: [
        "AWS",
        "Docker",
        "Git",
        "GitHub",
        "Jenkins",
        "Azure",
        "Jira",
        "Confluence",
      ],
    },
    {
      name: "Méthodes de travail",
      skills: [
        "Scrum",
        "SAFe",
        "Tests fonctionnels et de bout en bout",
        "Documentation technique",
      ],
    },
    {
      name: "Utilisé sur ce site",
      skills: ["Next.js", "React", "Tailwind CSS", "Drizzle", "SQLite"],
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
  reference: "Référence :",
  retry: "Réessayer",
};
