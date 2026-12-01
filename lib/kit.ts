/**
 * The Texas Starter Kit product listing. Titles and page counts only:
 * the kit interior is sold as a PDF and is never shipped in this site.
 * Page counts match the built kit (98 Letter pages).
 */
export const KIT = {
  id: "texas-starter",
  name: "Texas Starter Kit",
  price: 29,
  pages: 98,
  format: "Printable PDF, US Letter",
};

export type KitSection = {
  num: string;
  title: string;
  pages: number;
  body: string;
  inside: string[];
  preview?: boolean;
};

export const KIT_SECTIONS: KitSection[] = [
  {
    num: "01",
    title: "Start here and Texas law",
    pages: 4,
    preview: true,
    body: "Texas law in plain words, leaving a public school, your first two weeks, and a written curriculum page to sign.",
    inside: ["Your home school is a private school", "Leaving a public school, with a withdrawal record", "Your first two weeks, step by step", "Our written curriculum"],
  },
  {
    num: "02",
    title: "Year planner",
    pages: 39,
    preview: true,
    body: "36 weeks in four terms. Each week has a theme, a character focus, and a focus in all five Texas subjects for younger and older learners, on a page you write on.",
    inside: ["How to use the planner", "Term 1 · Home & Belonging, weeks 1–9", "Term 2 · Texas & Our Nation, weeks 10–18", "Term 3 · How Things Work, weeks 19–27", "Term 4 · Growing Up Wise, weeks 28–36", "A blank week to copy"],
  },
  {
    num: "03",
    title: "Two complete teachable weeks",
    pages: 20,
    body: "Week A for ages 6–8 and Week B for ages 10–13. Goals, materials, five days of lessons in every subject, stories and passages, worksheets, and an answer key.",
    inside: ["Week A · Our Neighborhood Map: five days, three decodable stories, four worksheets", "Week B · Water: Where It Comes From and Who Decides: five days, three Texas passages, two worksheets", "Answer key for both weeks"],
  },
  {
    num: "04",
    title: "Good Citizenship unit",
    pages: 13,
    body: "Six lessons from the kitchen table to the Capitol, each with a family talk, younger and older activities, a verse, and a check. Printables, a unit project, and a rubric.",
    inside: ["Honesty", "Responsibility", "Respect for neighbors and helpers", "Texas symbols, story, and pledge", "Three branches, two levels of government", "Taking part: voting, speaking, serving", "Family Constitution, helper interview, government chart, disagreeing-well cards"],
  },
  {
    num: "05",
    title: "Texas record pages",
    pages: 8,
    body: "The paper record for your binder: attendance for the year, a month at a glance, the weekly subject log, subject hours by term, and a year-end course record.",
    inside: ["Attendance for the year (two pages)", "Month at a glance", "Weekly subject log", "Subject hours by term", "Year-end course record"],
  },
  {
    num: "06",
    title: "Portfolio",
    pages: 6,
    body: "A portfolio cover, a monthly work-sample sheet, a reading list, a photo and project log, and a year-end reflection.",
    inside: ["My School Year cover", "This month’s best work", "Reading list", "Photo and project log", "Looking back on the year"],
  },
  {
    num: "07",
    title: "Wisdom cards",
    pages: 5,
    body: "24 cut-apart cards. Each has a virtue, a KJV verse, plain words, and something to try today.",
    inside: ["Honesty, kindness, diligence, gentle speech, faithfulness, gratitude", "Stewardship, courage, patience, self-control, generosity, humility", "Respect, service, wisdom, peacemaking, obedience, compassion", "Prudence, joy, loyalty, fairness, order, perseverance"],
  },
];

export const KIT_PREVIEW = [
  { src: "/kit/texas-kit-preview-01.png", alt: "Kit cover: The Texas Starter Kit", caption: "Cover" },
  { src: "/kit/texas-kit-preview-02.png", alt: "Welcome page with the list of seven sections", caption: "Welcome and what’s inside" },
  { src: "/kit/texas-kit-preview-08.png", alt: "How to use the year planner", caption: "How to use the planner" },
  { src: "/kit/texas-kit-preview-09.png", alt: "Planner week 1, Our family story", caption: "Planner week 1" },
];
