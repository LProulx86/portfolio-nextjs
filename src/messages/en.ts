export const site = {
  skip: "Skip to content",
  newTab: "opens in a new tab",
};

export const navigation = {
  label: "Main",
  home: "Home",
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
    "Full-stack developer since 2022, most recently on learning platforms. Vue.js and Angular in front, Java, PHP and SQL behind. This site is my Next.js work.",
  links: "Find me",
  github: "GitHub",
  linkedin: "LinkedIn",
  email: "Email",
};

export const cv = {
  label: "CV (PDF)",
  labelInEnglish: "CV (PDF, in English)",
  updated: "updated {date}",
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
  lead: "Full-stack developer in Québec since 2022. I take features from analysis to production in small agile teams.",
  paragraphs: [
    "I’m a lead developer at Ciao, a consulting firm, where I worked on Brio for Université Laval and led a project with a team of 3 to 5 developers. Before that, I rebuilt the administration interfaces of Praxar, a learning platform, and spent two years at nventive on mobile and web apps in C# and .NET, including an open-source map module.",
    "I own a feature from analysis to the production release. I work it out with designers, product owners and the people who will use it, build it across the stack, test it, and write the documentation. A background in photography shows in how I look at layout.",
    "This site is my Next.js work: I built it on my own to show my past projects, in English and in French. My professional front-end work is in Vue.js and Angular.",
  ],
  skills: "Skills",
  skillGroups: [
    {
      name: "Languages",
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
      name: "Front end",
      skills: [
        "Vue.js",
        "Vuetify",
        "Angular",
        "Uno Platform",
        "Responsive layouts",
      ],
    },
    {
      name: "Back end and APIs",
      skills: ["Node.js", "Express", "REST", "WebSockets", "Hibernate", ".NET"],
    },
    { name: "Data", skills: ["Oracle", "MongoDB", "Firebase", "OpenSearch"] },
    {
      name: "Cloud and tooling",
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
      name: "Ways of working",
      skills: [
        "Scrum",
        "SAFe",
        "Functional and end-to-end testing",
        "Technical documentation",
      ],
    },
    {
      name: "Used on this site",
      skills: ["Next.js", "React", "Tailwind CSS", "Drizzle", "SQLite"],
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
