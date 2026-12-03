export const site = {
  skip: "Skip to content",
};

export const navigation = {
  label: "Main",
  languages: "Language",
  work: "Work",
  about: "About",
  contact: "Contact",
  menu: "Menu",
  close: "Close",
};

export const footer = {
  github: "GitHub",
  linkedin: "LinkedIn",
  email: "Email",
  source: "Source code on GitHub",
  code: "Code MIT",
  content: "content all rights reserved",
};

export const home = {
  metaTitle: "Full-stack developer",
  metaDescription:
    "{name}, full-stack developer in {location}. Case studies on learning platforms, from the interface to the database.",
  headline:
    "I build learning platforms, <accent>from the interface to the database.</accent>",
  location: "Based in {location}",
  intro:
    "Full-stack developer on e-learning products. Vue.js and Angular in front, Java, PHP and SQL behind. This Next.js site is the portfolio of my past experience.",
  links: "Find me",
  github: "GitHub",
  linkedin: "LinkedIn",
  cv: "CV (PDF)",
  email: "Email",
};

export const caseStudies = {
  heading: "Case studies",
  count: "{count, plural, one {# project} other {# projects}}",
  empty: "No case study is published yet.",
  team: "{size, select, exact {team of {max}} other {team of {min} to {max}}}",
};

export const caseStudy = {
  position: "Case study {number} / {total}",
  details: "Details",
  period: "Period",
  periodRange: "{start} to {end}",
  periodOngoing: "{start}, ongoing",
  team: "Team",
  teamSize:
    "{size, select, exact {Team of {max}} other {{min} to {max} developers}}",
  role: "My role",
  stack: "Stack",
  contents: "Contents",
  problem: "Problem",
  myRole: "Role",
  choices: "Technical choices",
  result: "Result",
  anonymizedLabel: "Anonymized",
  anonymizedText:
    "Client details are general on purpose. The diagrams show the structure of the work, not the client’s system.",
  openFigure: "Open the full-size image",
  otherCaseStudies: "Other case studies",
  previous: "Previous",
  next: "Next",
};

export const work = {
  intro:
    "Case studies from my recent work: the problem, my role, the technical choices and the result.",
};

export const fallback = {
  label: "Not translated",
  text: "Some texts are not translated yet, and are shown in English.",
};

export const about = {
  lead: "Full-stack developer on e-learning products, from the interface to the database.",
  paragraphs: [
    "I work on e-learning products. I usually take a feature from the interface to the database: the Vue.js or Angular screen, the Java or PHP service behind it, then the SQL schema and queries.",
    "I like work that stays easy to change: clear names, small functions, tests where they pay off, and decisions written down.",
    "This site is my Next.js work. I built it to show my past projects, in English and in French.",
  ],
  skills: "Skills",
  skillGroups: [
    {
      name: "Languages",
      skills: ["Java", "PHP", "TypeScript", "JavaScript", "SQL"],
    },
    {
      name: "Front end",
      skills: ["Vue.js", "Angular", "React", "HTML", "CSS"],
    },
    { name: "Back end", skills: ["REST APIs", "Relational databases"] },
    {
      name: "Ways of working",
      skills: ["Code review", "Automated tests", "Git"],
    },
  ],
};

export const notFound = {
  title: "Page not found",
  text: "This page does not exist, or has moved.",
  home: "Go to the home page",
};

export const error = {
  title: "Something went wrong",
  text: "Please try again in a moment.",
  reference: "Reference:",
  retry: "Try again",
};
