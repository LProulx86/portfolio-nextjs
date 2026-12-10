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
  building: "How this site is built",
  privacy: "Privacy",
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
    "This site is my Next.js work: I built it with Claude Code as my coding assistant, to show my past projects, in English and in French. My professional front-end work is in Vue.js and Angular.",
  ],
  buildingLink: "Read how it is built.",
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

export const building = {
  title: "How this site is built",
  lead: "I planned and built this site in about four weeks, part-time, with an AI coding assistant. This page tells how: the plan, the architecture, the decisions, what changed along the way, what was new to me, and how I worked with the assistant.",
  glance: "At a glance",
  stack: {
    label: "Stack",
    value: "Next.js {next}, React {react}, TypeScript, Tailwind CSS",
  },
  facts: [
    { label: "Data", value: "SQLite and Drizzle, on Fly.io in Toronto" },
    { label: "Languages", value: "English and French, on every page" },
    {
      label: "Performance",
      value: "Lighthouse 95 or more on a simulated phone",
    },
    {
      label: "Accessibility",
      value: "WCAG 2.2 AA, checked with axe on every page",
    },
    { label: "Tests", value: "Over 250, run on every pull request" },
  ],
  readMore: "Read more",
  sections: [
    {
      id: "plan",
      heading: "The plan",
      paragraphs: [
        "Before any code, I wrote an issue plan: 49 issues in four milestones, each with what it depends on and when it is done. The first issues were decisions, not code: the licence, the stack, the content model, the languages, the visual direction and the hosting.",
        "Each decision with a real alternative got a short record: the context, the options, the choice and its consequences. Each issue then became one pull request, with a checklist for screen widths, both languages, accessibility and private data.",
      ],
      links: [
        { label: "The issue plan", path: "blob/main/docs/issue-plan.md" },
        { label: "The decision records", path: "tree/main/docs/decisions" },
        { label: "The workflow", path: "blob/main/docs/workflow.md" },
      ],
    },
    {
      id: "architecture",
      heading: "The architecture",
      paragraphs: [
        "One Next.js app, with the App Router. Server components read the content through a small data layer, and every public page is static: it is served from a cache in memory, so a visitor never waits on the database.",
        "The case studies, their images and the CV live in SQLite, through Drizzle. The rest, such as the about text, lives in the code. When the content changes, a protected route refreshes only the pages that use it. Every input is checked with zod, and the server code cannot be imported by the browser.",
      ],
      links: [
        {
          label: "Decision: architecture and stack",
          path: "blob/main/docs/decisions/0002-architecture-and-stack.md",
        },
        { label: "Caching and refreshes", path: "blob/main/docs/caching.md" },
        { label: "Server security", path: "blob/main/docs/security.md" },
      ],
    },
    {
      id: "decisions",
      heading: "Decisions that shaped it",
      paragraphs: [
        "The code is open under the MIT licence, and the content is all rights reserved. The site runs on Fly.io in Toronto, the only region in Canada, on one machine that never sleeps, for a few dollars a month.",
        "Each language has its own address, /en and /fr. When a French text is missing, only that text falls back to English, with a notice and the right language tag for screen readers. The design started from a mockup, turned into a brief of rules: typefaces, colours with measured contrast, spacing and motion.",
      ],
      links: [
        {
          label: "Decision: licence",
          path: "blob/main/docs/decisions/0001-licence.md",
        },
        {
          label: "Decision: languages",
          path: "blob/main/docs/decisions/0004-languages-and-i18n.md",
        },
        {
          label: "Decision: hosting and domain",
          path: "blob/main/docs/decisions/0006-hosting-and-domain.md",
        },
        { label: "The design brief", path: "blob/main/docs/design-brief.md" },
      ],
    },
    {
      id: "changes",
      heading: "What changed from the plan",
      paragraphs: [
        "Every text was going to live in the database, in Markdown. While building the home page, I saw that only the case studies change and grow. The rest moved to the code, and every text became plain text, with no Markdown to render or secure.",
        "Each pull request was going to get its own preview site. One password-protected site, deployed from main, was enough until launch. The Docker image also runs next start rather than the standalone output, which left out the native SQLite driver.",
        "Measuring changed smaller things. The mono font is no longer preloaded, because it delayed the title, and the motion was tuned until the scores held.",
      ],
      links: [
        {
          label: "Decision: plain text, case studies only",
          path: "blob/main/docs/decisions/0008-plain-text-and-case-studies-only.md",
        },
        {
          label: "Decision: one site until launch",
          path: "blob/main/docs/decisions/0007-single-site-until-public.md",
        },
        { label: "Pull request: performance", path: "pull/91" },
        { label: "Pull request: motion", path: "pull/93" },
      ],
    },
    {
      id: "new",
      heading: "What was new to me",
      paragraphs: [
        "My professional front-end work is in Vue.js and Angular, with Java, PHP and SQL behind. React and Next.js were new to me, and this site is where I learned them: server components, server actions, the cache and its tags, and view transitions between pages.",
        "Drizzle, Fly.io and Tailwind CSS were new as well. What I already knew carried over: planning before coding, writing decisions down, testing, and checking accessibility along the way.",
      ],
      links: [
        { label: "Pull request: cache and refreshes", path: "pull/78" },
        { label: "Pull request: accessibility", path: "pull/90" },
        { label: "Every pull request", path: "pulls?q=is%3Apr+is%3Amerged" },
      ],
    },
    {
      id: "ai",
      heading: "Working with an AI assistant",
      paragraphs: [
        "I used Claude Code every day, as a coding assistant. I set the plan, made the decisions and wrote the content and design rules. It drafted the code, the tests and the docs from them, one issue at a time.",
        "I own what was merged. Every change went through lint, types, tests and a build, then a code review before its pull request. I checked the pages myself in the browser, measured them with Lighthouse and axe, and sent back what did not hold up, such as an animation that felt jerky or a title cut off during a transition. I can explain and debug every part of the site.",
      ],
      links: [
        { label: "Pull request: share images", path: "pull/94" },
        { label: "The workflow", path: "blob/main/docs/workflow.md" },
      ],
    },
  ],
};

export const privacy = {
  title: "Privacy",
  lead: "This site counts its visits on its own server. It sets no cookies, uses no outside service, and counts with its own small script only.",
  sections: [
    {
      id: "counted",
      heading: "What is counted",
      paragraphs: [
        "Each time a page is opened, the CV is downloaded, or a service such as LinkedIn or Slack shows a preview of a link to the site, the server saves the time, the address of the page, and the name of the site you came from, such as linkedin.com, when your browser shares it.",
        "A small script of the site sends the address of each page you open, with a random number that your browser keeps until you close the tab. This number only puts the pages of one visit in order: it is not linked to you, and a new tab gets a new one.",
        "The script also sends the time zone set on your device, such as America/Toronto. It only shows a large region, such as eastern Canada or France, never where you are exactly. It also notes whether you clicked, touched, typed or scrolled on a page, only to tell people from robots.",
        "Apart from that, the site does not save your IP address, the name of your browser or device, or anything else that could identify you. Search engines and other robots are not counted.",
      ],
    },
    {
      id: "kept",
      heading: "How long it is kept",
      paragraphs: [
        "Each visit is deleted after 90 days. The numbers stay on the server of the site, in Toronto, and only I read them.",
      ],
    },
    {
      id: "why",
      heading: "Why",
      paragraphs: [
        "To know which pages are read, and whether the site is visited after I share a link to it.",
      ],
    },
  ],
};
