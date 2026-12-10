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
  building: "Comment ce site est construit",
  privacy: "Confidentialité",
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
    "Ce site est mon projet en Next.js : je l’ai construit avec Claude Code comme assistant de programmation, pour présenter mes réalisations, en anglais et en français. Côté interface, mon expérience professionnelle est en Vue.js et en Angular.",
  ],
  buildingLink: "Voyez comment il est construit.",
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

export const building: typeof english.building = {
  title: "Comment ce site est construit",
  lead: "J’ai planifié et construit ce site en environ quatre semaines à temps partiel, avec un assistant de programmation IA. Cette page raconte comment : le plan, l’architecture, les décisions, ce qui a changé en chemin, ce qui était nouveau pour moi et comment j’ai travaillé avec l’assistant.",
  glance: "En un coup d’œil",
  stack: {
    label: "Technologies",
    value: "Next.js {next}, React {react}, TypeScript, Tailwind CSS",
  },
  facts: [
    { label: "Données", value: "SQLite et Drizzle, sur Fly.io à Toronto" },
    { label: "Langues", value: "Anglais et français, sur chaque page" },
    {
      label: "Performance",
      value: "Lighthouse 95 ou plus sur un téléphone simulé",
    },
    {
      label: "Accessibilité",
      value: "WCAG 2.2 AA, vérifiée avec axe sur chaque page",
    },
    { label: "Tests", value: "Plus de 250, lancés à chaque demande de fusion" },
  ],
  readMore: "Pour en savoir plus (en anglais)",
  sections: [
    {
      id: "plan",
      heading: "Le plan",
      paragraphs: [
        "Avant d’écrire du code, j’ai rédigé un plan de travail : 49 tâches en quatre étapes, chacune avec ses dépendances et ses critères de fin. Les premières tâches étaient des décisions, pas du code : la licence, les technologies, le modèle de contenu, les langues, la direction visuelle et l’hébergement.",
        "Chaque décision qui avait une vraie solution de rechange a fait l’objet d’une courte note : le contexte, les options, le choix et ses conséquences. Chaque tâche est ensuite devenue une demande de fusion, avec une liste de vérification pour les largeurs d’écran, les deux langues, l’accessibilité et les données privées.",
      ],
      links: [
        { label: "Le plan de travail", path: "blob/main/docs/issue-plan.md" },
        { label: "Les notes de décision", path: "tree/main/docs/decisions" },
        { label: "La façon de travailler", path: "blob/main/docs/workflow.md" },
      ],
    },
    {
      id: "architecture",
      heading: "L’architecture",
      paragraphs: [
        "Une seule application Next.js, avec l’App Router. Les composants serveur lisent le contenu par une petite couche de données, et chaque page publique est statique : elle est servie à partir d’un cache en mémoire, alors un visiteur n’attend jamais la base de données.",
        "Les études de cas, leurs images et le CV sont dans SQLite, par Drizzle. Le reste, comme le texte de la page À propos, est dans le code. Quand le contenu change, une route protégée rafraîchit seulement les pages qui l’utilisent. Chaque entrée est validée avec zod, et le code serveur ne peut pas être importé par le navigateur.",
      ],
      links: [
        {
          label: "Décision : architecture et technologies",
          path: "blob/main/docs/decisions/0002-architecture-and-stack.md",
        },
        {
          label: "Cache et rafraîchissements",
          path: "blob/main/docs/caching.md",
        },
        { label: "Sécurité du serveur", path: "blob/main/docs/security.md" },
      ],
    },
    {
      id: "decisions",
      heading: "Les décisions qui l’ont façonné",
      paragraphs: [
        "Le code est ouvert sous licence MIT, et le contenu est protégé, tous droits réservés. Le site tourne sur Fly.io à Toronto, la seule région au Canada, sur une machine qui ne s’endort jamais, pour quelques dollars par mois.",
        "Chaque langue a sa propre adresse, /en et /fr. Quand un texte français manque, seul ce texte s’affiche en anglais, avec un avis et la bonne langue indiquée aux lecteurs d’écran. Le design est parti d’une maquette, traduite en règles : polices, couleurs au contraste mesuré, espacements et mouvement.",
      ],
      links: [
        {
          label: "Décision : licence",
          path: "blob/main/docs/decisions/0001-licence.md",
        },
        {
          label: "Décision : langues",
          path: "blob/main/docs/decisions/0004-languages-and-i18n.md",
        },
        {
          label: "Décision : hébergement et domaine",
          path: "blob/main/docs/decisions/0006-hosting-and-domain.md",
        },
        {
          label: "Les règles de design",
          path: "blob/main/docs/design-brief.md",
        },
      ],
    },
    {
      id: "changes",
      heading: "Ce qui a changé en cours de route",
      paragraphs: [
        "Tous les textes devaient vivre dans la base de données, en Markdown. En construisant la page d’accueil, j’ai vu que seules les études de cas changent et s’ajoutent. Le reste est passé dans le code, et tous les textes sont devenus du texte brut, sans Markdown à afficher ni à sécuriser.",
        "Chaque demande de fusion devait avoir son propre site d’aperçu. Un seul site protégé par mot de passe, déployé à partir de main, a suffi jusqu’au lancement. L’image Docker lance aussi next start plutôt que la version standalone, qui laissait de côté le pilote SQLite natif.",
        "Les mesures ont changé de plus petites choses. La police mono n’est plus préchargée, parce qu’elle retardait le titre, et le mouvement a été ajusté jusqu’à ce que les scores tiennent.",
      ],
      links: [
        {
          label: "Décision : texte brut, études de cas seulement",
          path: "blob/main/docs/decisions/0008-plain-text-and-case-studies-only.md",
        },
        {
          label: "Décision : un seul site jusqu’au lancement",
          path: "blob/main/docs/decisions/0007-single-site-until-public.md",
        },
        { label: "Demande de fusion : performance", path: "pull/91" },
        { label: "Demande de fusion : mouvement", path: "pull/93" },
      ],
    },
    {
      id: "new",
      heading: "Ce qui était nouveau pour moi",
      paragraphs: [
        "Côté interface, mon expérience professionnelle est en Vue.js et en Angular, avec Java, PHP et SQL côté serveur. React et Next.js étaient nouveaux pour moi, et c’est avec ce site que je les ai appris : les composants serveur, les actions serveur, le cache et ses étiquettes, et les transitions entre les pages.",
        "Drizzle, Fly.io et Tailwind CSS étaient nouveaux aussi. Ce que je savais déjà m’a servi : planifier avant de coder, noter les décisions, tester et vérifier l’accessibilité en chemin.",
      ],
      links: [
        {
          label: "Demande de fusion : cache et rafraîchissements",
          path: "pull/78",
        },
        { label: "Demande de fusion : accessibilité", path: "pull/90" },
        {
          label: "Toutes les demandes de fusion",
          path: "pulls?q=is%3Apr+is%3Amerged",
        },
      ],
    },
    {
      id: "ai",
      heading: "Travailler avec un assistant IA",
      paragraphs: [
        "J’ai utilisé Claude Code tous les jours, comme assistant de programmation. J’établissais le plan, je prenais les décisions et j’écrivais les règles de contenu et de design. Il rédigeait le code, les tests et la documentation à partir de ces règles, une tâche à la fois.",
        "Je réponds de ce qui a été fusionné. Chaque changement passait par le lint, les types, les tests et un build, puis par une revue de code avant sa demande de fusion. J’ai vérifié les pages moi-même dans le navigateur, je les ai mesurées avec Lighthouse et axe, et j’ai renvoyé ce qui ne tenait pas, comme une animation saccadée ou un titre coupé pendant une transition. Je peux expliquer et déboguer chaque partie du site.",
      ],
      links: [
        {
          label: "La demande de fusion des images de partage",
          path: "pull/94",
        },
        { label: "La façon de travailler", path: "blob/main/docs/workflow.md" },
      ],
    },
  ],
};

export const privacy: typeof english.privacy = {
  title: "Confidentialité",
  lead: "Ce site compte ses visites sur son propre serveur. Il ne dépose aucun témoin (cookie), n'utilise aucun service externe et compte uniquement avec son propre petit script.",
  sections: [
    {
      id: "counted",
      heading: "Ce qui est compté",
      paragraphs: [
        "Chaque fois qu'une page est ouverte, que le CV est téléchargé ou qu'un service comme LinkedIn ou Slack affiche l'aperçu d'un lien vers le site, le serveur enregistre l'heure, l'adresse de la page et le nom du site d'où vous venez, comme linkedin.com, si votre navigateur le transmet.",
        "Un petit script du site envoie l'adresse de chaque page que vous ouvrez, avec un numéro tiré au hasard que votre navigateur garde jusqu'à la fermeture de l'onglet. Ce numéro sert seulement à remettre en ordre les pages d'une même visite : il n'est pas lié à vous, et un nouvel onglet en reçoit un nouveau.",
        "Le script envoie aussi le fuseau horaire réglé sur votre appareil, comme America/Toronto. Il indique seulement une grande région, comme l'est du Canada ou la France, jamais l'endroit exact où vous êtes. Il note aussi si vous avez cliqué, touché l'écran, tapé au clavier ou fait défiler une page, seulement pour distinguer les personnes des robots.",
        "À part cela, le site n'enregistre ni votre adresse IP, ni le nom de votre navigateur ou de votre appareil, ni rien d'autre qui pourrait vous identifier. Les moteurs de recherche et les autres robots ne sont pas comptés.",
      ],
    },
    {
      id: "kept",
      heading: "Durée de conservation",
      paragraphs: [
        "Chaque visite est effacée après 90 jours. Les chiffres restent sur le serveur du site, à Toronto, et je suis le seul à les consulter.",
      ],
    },
    {
      id: "why",
      heading: "Pourquoi",
      paragraphs: [
        "Pour savoir quelles pages sont lues, et si le site est visité après que j'en partage le lien.",
      ],
    },
  ],
};
