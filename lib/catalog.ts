import { CORE_LESSONS, FIRST_SHELF_STEPS } from "@/lib/lessons";

export type QuizQuestion = {
  prompt: string;
  choices: string[];
  answer: number;
};

export type Lesson = {
  id: string;
  title: string;
  subject: string;
  recordSubjects: string[];
  grade: string;
  minutes: number;
  approaches: string[];
  ageBand: string;
  objectives: string[];
  videoId: string;
  videoTitle: string;
  videoCredit: string;
  worksheet: string[];
  parentNote: string;
  quiz: QuizQuestion[];
  wisdomTitle: string;
  wisdomBody: string;
  wisdomVerse: string;
  /** What to gather before the lesson. */
  materials?: string[];
  /** The parent's script, step by step. */
  teach?: string[];
};

export type Pod = {
  id: string;
  name: string;
  neighborhood: string;
  city: string;
  ages: string;
  days: string;
  meeting: string;
  sizeLabel: string;
  openSpots: number;
  approach: string;
  about: string;
  hostNote: string;
};

export type Devotion = {
  weekday: number;
  title: string;
  reference: string;
  verse: string;
  body: string;
  lessonIds: string[];
};

/** The first HomeBase shelf. The writing is original. Where a video is attached it is optional enrichment, credited to its teacher. */
const FIRST_SHELF: Lesson[] = [
  {
    id: "READ-K-U1-L03",
    title: "The letter L, like lion",
    subject: "Reading",
    recordSubjects: ["Reading", "Spelling"],
    grade: "Kindergarten",
    minutes: 20,
    approaches: ["montessori", "classical"],
    ageBand: "Ages 5–6",
    objectives: [
      "Hear and say the /l/ sound at the start of a word.",
      "Find the letter L in three familiar words.",
      "Write a capital L and a lowercase l.",
    ],
    videoId: "SkVp_HtPmsg",
    videoTitle: "The Letter L | Khan Academy Kids",
    videoCredit: "Khan Academy Kids",
    worksheet: [
      "Say these words slowly and tap the table when you hear /l/: lion, moon, leaf, sun, lamp, map.",
      "Circle the ones that start with L: leaf, lamp, lion. Leave moon, sun, and map alone.",
      "Trace L five times in the air, then five times on paper. Say “L, /l/, lion” each time.",
      "Spelling with tiles or paper scraps: lap, lip, log. Mix the letters and build them again.",
    ],
    parentNote: "Stop while the child is still willing. Twenty honest minutes is a full lesson.",
    quiz: [
      {
        prompt: "Which word starts with the /l/ sound?",
        choices: ["Moon", "Leaf", "Sun"],
        answer: 1,
      },
      {
        prompt: "The letter L says…",
        choices: ["/l/ like lion", "/m/ like moon", "/s/ like sun"],
        answer: 0,
      },
      {
        prompt: "Which of these is a real L word?",
        choices: ["Zq", "Lap", "Mx"],
        answer: 1,
      },
    ],
    wisdomTitle: "A gentle word",
    wisdomBody:
      "The letter L can start lion, and it can start love. Practice one kind sentence at lunch. A soft word is a strong word in a house.",
    wisdomVerse: "A soft answer turneth away wrath. — Proverbs 15:1 (KJV)",
  },
  {
    id: "MATH-G2-U3-L01",
    title: "Fair shares: halves and fourths",
    subject: "Mathematics",
    recordSubjects: ["Mathematics"],
    grade: "Grade 2",
    minutes: 25,
    approaches: ["montessori", "project"],
    ageBand: "Ages 6–8",
    objectives: [
      "Say what a half and a fourth are, using a real object.",
      "Split something into equal parts, not just any parts.",
      "Write 1/2 and 1/4.",
    ],
    videoId: "Z3SyYL60ELQ",
    videoTitle: "Fractions for Kids (Halves and Fourths)",
    videoCredit: "Khan Academy Kids",
    worksheet: [
      "Fold a paper in half. Both sides should match. Label each side 1/2.",
      "Fold it again. You have four equal parts. Label one part 1/4.",
      "Draw a cracker shared by two children, then a banana shared by four. Say who gets which part.",
      "Word problem: Four apple slices. Two children. How many slices each, if the share is fair?",
    ],
    parentNote: "Use a snack you were going to eat anyway. The kitchen counts as the classroom.",
    quiz: [
      {
        prompt: "A fair half means…",
        choices: ["Two parts that match", "One big piece and one crumb", "Any two pieces"],
        answer: 0,
      },
      {
        prompt: "How do you write one fourth?",
        choices: ["1/2", "1/4", "4/1"],
        answer: 1,
      },
      {
        prompt: "Four apple slices shared fairly by two children. Each child gets…",
        choices: ["1 slice", "2 slices", "4 slices"],
        answer: 1,
      },
    ],
    wisdomTitle: "A fair table",
    wisdomBody:
      "Fair does not mean one child takes the piece they like and calls the rest equal. We look, we match the parts, and then we share. Nobody’s portion is smaller on purpose.",
    wisdomVerse: "Better is a dry morsel, and quietness therewith, than an house full of sacrifices with strife. — Proverbs 17:1 (KJV)",
  },
  {
    id: "MATH-G3-U1-L02",
    title: "Tens and ones, counted honestly",
    subject: "Mathematics",
    recordSubjects: ["Mathematics"],
    grade: "Grade 3",
    minutes: 30,
    approaches: ["classical", "project", "montessori"],
    ageBand: "Ages 8–9",
    objectives: [
      "Show a two-digit number as tens and ones.",
      "Explain why ten ones become one ten.",
      "Count a set without skipping or double-counting.",
    ],
    videoId: "wx2gI8iwMCA",
    videoTitle: "Introduction to place value",
    videoCredit: "Khan Academy",
    worksheet: [
      "Build 37 with blocks, sticks, or paper strips: three tens and seven ones.",
      "Draw a tiny street of three ten-houses and seven single houses. Label it 37.",
      "Trade: start with 10 ones. Bundle them. Say what you have now.",
      "Write three numbers a parent calls out (for example 24, 50, 16) as tens and ones.",
    ],
    parentNote: "Let the building come first and the worksheet second. If the count is wrong, recount. Do not round it to look finished.",
    quiz: [
      {
        prompt: "37 is…",
        choices: ["3 tens and 7 ones", "7 tens and 3 ones", "37 tens"],
        answer: 0,
      },
      {
        prompt: "Ten ones bundled together make…",
        choices: ["One ten", "One hundred", "Zero"],
        answer: 0,
      },
      {
        prompt: "Why recount when you are unsure?",
        choices: ["So the paper looks busy", "So the number is honest", "So you can skip the lesson"],
        answer: 1,
      },
    ],
    wisdomTitle: "Honest weights",
    wisdomBody:
      "A count you fudge is a small lie. In this house we would rather be slow and right. An honest number is a way of loving the truth.",
    wisdomVerse: "A false balance is abomination to the Lord: but a just weight is his delight. — Proverbs 11:1 (KJV)",
  },
  {
    id: "MATH-G3-U2-L04",
    title: "What a fraction means",
    subject: "Mathematics",
    recordSubjects: ["Mathematics"],
    grade: "Grade 3",
    minutes: 30,
    approaches: ["classical", "project"],
    ageBand: "Ages 8–9",
    objectives: [
      "Name the bottom number as how many equal parts.",
      "Name the top number as how many of those parts we mean.",
      "Refuse a fraction when the parts are not equal.",
    ],
    videoId: "jgWqSjgMAtw",
    videoTitle: "Fraction basics | 3rd grade",
    videoCredit: "Khan Academy",
    worksheet: [
      "Draw a rectangle. Cut it into 4 equal parts. Shade 1. Write 1/4.",
      "Draw a circle. Cut it into 3 equal parts. Shade 2. Write 2/3.",
      "Draw a shape split into pieces that are not equal. Write why it is not a fair fraction.",
      "Tell a parent: in 3/4, what does the 4 mean, and what does the 3 mean?",
    ],
    parentNote: "If the drawing is uneven, that is the lesson. Equal parts are the whole point.",
    quiz: [
      {
        prompt: "In the fraction 1/4, the 4 means…",
        choices: ["Four unequal pieces", "Four equal parts in the whole", "Four wholes"],
        answer: 1,
      },
      {
        prompt: "Which picture can be called 1/2?",
        choices: ["A bar split into two matching halves, one shaded", "A bar split into a tiny piece and a huge piece", "A bar with no split"],
        answer: 0,
      },
      {
        prompt: "What does the top number tell you?",
        choices: ["How many of the equal parts we mean", "The child’s age", "How many wholes we threw away"],
        answer: 0,
      },
    ],
    wisdomTitle: "Parts of one house",
    wisdomBody:
      "A fraction is a whole, cut fairly, with some of the parts named. A family is a little like that. Different people, one house, and the shares should be true.",
    wisdomVerse: "Be kindly affectioned one to another with brotherly love. — Romans 12:10 (KJV)",
  },
  {
    id: "SCI-G5-U2-L01",
    title: "How a leaf uses sunlight",
    subject: "Science",
    recordSubjects: ["Science"],
    grade: "Grade 5",
    minutes: 35,
    approaches: ["project", "montessori", "ap-ib"],
    ageBand: "Ages 10–12",
    objectives: [
      "Name what a green plant takes in: light, water, and air.",
      "Name what it gives out that we can say in plain words: food for itself, and oxygen.",
      "Notice one real plant and describe it without rushing.",
    ],
    videoId: "_BLShUdXbN4",
    videoTitle: "Photosynthesis in organisms",
    videoCredit: "Khan Academy",
    worksheet: [
      "Step outside or to a window. Choose one plant. Sketch the leaf, the stem, and where the light hits it.",
      "Label three gifts the plant is using: sunlight, water, air.",
      "In one or two sentences, say where the plant’s food comes from. Not from a bag. From the work of the leaf.",
      "Write one way your family can tend a plant, a tree, or a patch of ground this week.",
    ],
    parentNote: "The chemical names can wait. Today the child should be able to tell the story of the leaf.",
    quiz: [
      {
        prompt: "A green plant uses sunlight to…",
        choices: ["Make food it can use to live and grow", "Turn into a rock", "Stop needing water"],
        answer: 0,
      },
      {
        prompt: "Which set is what the leaf needs for this work?",
        choices: ["Light, water, and air", "Only soil, and no light", "Candy and shade all day"],
        answer: 0,
      },
      {
        prompt: "Oxygen from plants matters because…",
        choices: ["People and many animals breathe it", "It paints the leaf purple", "It replaces the need for water"],
        answer: 0,
      },
    ],
    wisdomTitle: "Tend what you did not make",
    wisdomBody:
      "The leaf is doing quiet work we did not invent. Our part is to notice it, and not to waste the living things in our care. Stewardship starts in a yard, a pot, or a park.",
    wisdomVerse: "And the Lord God took the man, and put him into the garden of Eden to dress it and to keep it. — Genesis 2:15 (KJV)",
  },
  {
    id: "HIST-G6-U1-L02",
    title: "Rivers, cities, and neighbors",
    subject: "History",
    recordSubjects: ["History", "Good citizenship"],
    grade: "Grade 6",
    minutes: 40,
    approaches: ["classical", "ap-ib"],
    ageBand: "Ages 11–13",
    objectives: [
      "Say why early cities grew beside rivers.",
      "Name one gift of those cities: writing, the wheel, or law.",
      "Connect a city need then with a neighbor-need now.",
    ],
    videoId: "9GQdh2eGP-Y",
    videoTitle: "Ancient Mesopotamia | Early Civilizations",
    videoCredit: "Khan Academy",
    worksheet: [
      "Copy this meaning in your own words: Mesopotamia means the land between the rivers.",
      "List three things a river gave a city: water, soil after a flood, and a way to move food.",
      "Pick one invention you heard about (wheel, writing, or a great building). Write two sentences: who it helped, and what problem it answered.",
      "Citizenship question: name one way a neighborhood still needs fairness, the way a city needed it then. Water, roads, welcome, or telling the truth in a dispute.",
    ],
    parentNote: "Read the worksheet aloud together if the video is dense. The point is the story of people learning to live side by side.",
    quiz: [
      {
        prompt: "Mesopotamia means…",
        choices: ["Land between the rivers", "Land without water", "A single farm"],
        answer: 0,
      },
      {
        prompt: "Why did cities grow near rivers?",
        choices: ["Rivers gave water, fertile soil, and a way to carry goods", "Rivers kept all strangers away", "Rivers made farming impossible"],
        answer: 0,
      },
      {
        prompt: "A city needs more than walls. It also needs…",
        choices: ["Ways for neighbors to share water and settle disputes fairly", "Every person to live alone", "No memory of the past"],
        answer: 0,
      },
    ],
    wisdomTitle: "Neighbors, not just walls",
    wisdomBody:
      "A city is a promise that strangers can share water and still tell the truth to each other. Strength without justice is just a bigger wall. We practice the smaller version at home and on our street.",
    wisdomVerse: "He hath shewed thee, O man, what is good; and what doth the Lord require of thee, but to do justly, and to love mercy, and to walk humbly with thy God? — Micah 6:8 (KJV)",
  },
  {
    id: "WRITE-G4-U2-L02",
    title: "A short thank-you letter",
    subject: "Writing",
    recordSubjects: ["Grammar", "Writing"],
    grade: "Grade 4",
    minutes: 30,
    approaches: ["classical", "project"],
    ageBand: "Ages 9–11",
    objectives: [
      "Name the five parts of a friendly letter.",
      "Write a real thank-you with a date, greeting, body, closing, and name.",
      "Use a capital letter and an end mark in each sentence of the body.",
    ],
    videoId: "y2d-0dIimgY",
    videoTitle: "Letter Writing for Kids",
    videoCredit: "Andie Worsley",
    worksheet: [
      "Pick a real person: a grandparent, a neighbor, a teacher, or someone in the house.",
      "Write the date at the top.",
      "Greeting: “Dear ____,” with a comma.",
      "Body: two or three sentences. Name the gift, the help, or the time they gave. Say why it mattered. Check capitals and end marks.",
      "Closing and name: “Love,” or “Thank you,” and then your name. Read it aloud once before you call it done.",
    ],
    parentNote: "A letter that gets sent, or read at the table, is the assignment. Pretty paper is optional.",
    quiz: [
      {
        prompt: "Which set has the five parts of a friendly letter?",
        choices: [
          "Date, greeting, body, closing, name",
          "Title, map, quiz, grade, sticker",
          "Only a body, with no name",
        ],
        answer: 0,
      },
      {
        prompt: "A greeting in a friendly letter usually looks like…",
        choices: ["Dear Sam,", "HEY", "The end."],
        answer: 0,
      },
      {
        prompt: "Which sentence is ready for the body of the letter?",
        choices: [
          "thank you for the book",
          "Thank you for the book.",
          "thank You for the book",
        ],
        answer: 1,
      },
    ],
    wisdomTitle: "Thanks, said out loud",
    wisdomBody:
      "Gratitude that stays in your head blesses no one. A short letter is a way of telling the truth: someone loved you, and you noticed.",
    wisdomVerse: "In every thing give thanks. — 1 Thessalonians 5:18 (KJV)",
  },
  {
    id: "CIV-G5-U1-L02",
    title: "Needs, wants, and a faithful house",
    subject: "Good citizenship",
    recordSubjects: ["Good citizenship"],
    grade: "Grade 5",
    minutes: 30,
    approaches: ["classical", "project", "ap-ib"],
    ageBand: "Ages 10–14",
    objectives: [
      "Tell a need from a want with a plain reason.",
      "Name one way a household decides what to buy, share, or wait for.",
      "Connect honest money choices with being a good neighbor.",
    ],
    videoId: "6OAqNtueu0U",
    videoTitle: "Needs and Wants for Kids",
    videoCredit: "Buzz with B Learning",
    worksheet: [
      "Make two columns: Needs and Wants. Sort these: water, a video game, a coat in winter, candy, a safe place to sleep, a new toy.",
      "The video is aimed young. After it, write three sentences in your own words for an older reader. What is a need? What is a want? Why does the difference matter in a family?",
      "Look at one real choice this week (groceries, a gift, a trip). Write what you would put first, and what can wait.",
      "Citizenship line: name one need a neighbor might have that your family could notice without showing off.",
    ],
    parentNote: "Older children can treat the video as a starter, then do the writing. The thinking is the lesson, not the cartoon pace.",
    quiz: [
      {
        prompt: "Which of these is a need?",
        choices: ["Clean water", "A third pair of sneakers", "A toy on a Tuesday"],
        answer: 0,
      },
      {
        prompt: "A want is something…",
        choices: ["We can live without, even if we enjoy it", "We must have to stay alive", "The law says every child must own"],
        answer: 0,
      },
      {
        prompt: "A faithful house handles money by…",
        choices: [
          "Naming needs first and telling the truth about what can wait",
          "Hiding the grocery list",
          "Buying a want so nobody feels a feeling",
        ],
        answer: 0,
      },
    ],
    wisdomTitle: "Enough, and then generosity",
    wisdomBody:
      "Knowing the difference between a need and a want keeps a family from being ruled by the next thing. It also makes room to notice someone else. Good citizenship starts with an honest kitchen table.",
    wisdomVerse: "Better is little with the fear of the Lord than great treasure and trouble therewith. — Proverbs 15:16 (KJV)",
  },
];

export const LESSONS: Lesson[] = [
  ...FIRST_SHELF.map((lesson) => ({ ...lesson, ...(FIRST_SHELF_STEPS[lesson.id] ?? {}) })),
  ...CORE_LESSONS,
];

export const PODS: Pod[] = [
  {
    id: "oak-cliff-table",
    name: "Oak Cliff Kitchen Table",
    neighborhood: "Oak Cliff, near Bishop Arts",
    city: "Dallas, TX",
    ages: "Ages 6–10",
    days: "Tuesday and Thursday",
    meeting: "9:00 to noon, around a kitchen table and a backyard",
    sizeLabel: "8 children on the sample roster",
    openSpots: 3,
    approach: "project",
    about:
      "Mornings of projects, read-aloud, and lunch. Parents rotate the host table. Two days together, three days at home. The work from home comes back in a folder.",
    hostNote: "Sample host family. This is not a real gathering and no one is enrolled.",
  },
  {
    id: "lakewood-reading",
    name: "Lakewood Reading Circle",
    neighborhood: "Lakewood, East Dallas",
    city: "Dallas, TX",
    ages: "Ages 9–13",
    days: "Wednesday",
    meeting: "1:00 to 4:00, books and discussion",
    sizeLabel: "6 children on the sample roster",
    openSpots: 2,
    approach: "classical",
    about:
      "One afternoon for a shared book, a history timeline, and a short walk. Families keep the rest of the week. Children are expected to have read the chapter.",
    hostNote: "Sample host family. This is not a real gathering and no one is enrolled.",
  },
  {
    id: "plano-prairie",
    name: "Plano Prairie Pod",
    neighborhood: "West Plano",
    city: "Plano, TX",
    ages: "Ages 5–11",
    days: "Monday and Wednesday",
    meeting: "9:00 to noon, hands-on work",
    sizeLabel: "12 children on the sample roster",
    openSpots: 0,
    approach: "montessori",
    about:
      "A full sample roster, so the card shows a wait only. Materials stay on open shelves. The younger children and the older ones share a room with different work.",
    hostNote: "Sample host family. The “full” mark is demo data, not a real waitlist.",
  },
  {
    id: "duncanville-lab",
    name: "Duncanville Backyard Lab",
    neighborhood: "Duncanville",
    city: "Duncanville, TX",
    ages: "Ages 7–14",
    days: "Friday",
    meeting: "9:00 to 1:00, science and building",
    sizeLabel: "7 children on the sample roster",
    openSpots: 4,
    approach: "project",
    about:
      "One long Friday for experiments, gardens, and a written lab note. The note goes into the portfolio. Siblings are welcome in the same pod.",
    hostNote: "Sample host family. This is not a real gathering and no one is enrolled.",
  },
  {
    id: "richardson-logic",
    name: "Richardson Logic Table",
    neighborhood: "Richardson",
    city: "Richardson, TX",
    ages: "Grades 6–9",
    days: "Thursday",
    meeting: "1:00 to 4:30, seminar style",
    sizeLabel: "9 children on the sample roster",
    openSpots: 2,
    approach: "classical",
    about:
      "Older children read a short passage ahead of time and come ready to talk. A parent leads. No grades are given in the pod. The family keeps the record at home.",
    hostNote: "Sample host family. This is not a real gathering and no one is enrolled.",
  },
  {
    id: "pleasant-grove-room",
    name: "Pleasant Grove Family Room",
    neighborhood: "Pleasant Grove",
    city: "Dallas, TX",
    ages: "Ages 4–8",
    days: "Monday and Friday",
    meeting: "9:30 to noon, songs and hands",
    sizeLabel: "5 children on the sample roster",
    openSpots: 5,
    approach: "montessori",
    about:
      "A small room for the early years: songs, pouring work, letter sounds, and a snack. Built for families who want company without a long drive.",
    hostNote: "Sample host family. This is not a real gathering and no one is enrolled.",
  },
];

export const DEVOTIONS: Devotion[] = [
  {
    weekday: 0,
    title: "The house is the point",
    reference: "Psalm 127:1",
    verse: "Except the Lord build the house, they labour in vain that build it.",
    body: "Sunday can stay quiet. The lessons will be there tomorrow. Today, eat together and let the week wait. A plan is a servant. It is not the head of the house.",
    lessonIds: [],
  },
  {
    weekday: 1,
    title: "An honest count",
    reference: "Proverbs 11:1",
    verse: "A false balance is abomination to the Lord: but a just weight is his delight.",
    body: "When the math is slow, the temptation is to write the answer you wish you had. Don’t. An honest tens-and-ones count is practice for every bigger truth.",
    lessonIds: ["MATH-G3-U1-L02"],
  },
  {
    weekday: 2,
    title: "A soft answer",
    reference: "Proverbs 15:1",
    verse: "A soft answer turneth away wrath: but grievous words stir up anger.",
    body: "Letters and sounds are not only school. The words we pick at the table teach more than the worksheet. Say one kind sentence before the lesson starts.",
    lessonIds: ["READ-K-U1-L03", "WRITE-G4-U2-L02"],
  },
  {
    weekday: 3,
    title: "Fair parts",
    reference: "Romans 12:10",
    verse: "Be kindly affectioned one to another with brotherly love; in honour preferring one another.",
    body: "Halves and fourths are a kindness lesson in disguise. Equal parts. No one sneaking the bigger piece. Then we can enjoy what we have.",
    lessonIds: ["MATH-G2-U3-L01", "MATH-G3-U2-L04"],
  },
  {
    weekday: 4,
    title: "Keep the garden",
    reference: "Genesis 2:15",
    verse: "And the Lord God took the man, and put him into the garden of Eden to dress it and to keep it.",
    body: "A leaf is already at work. Our job is smaller and still real: water the pot, notice the tree, don’t treat the yard like a trash can. Wonder first. Lectures later.",
    lessonIds: ["SCI-G5-U2-L01"],
  },
  {
    weekday: 5,
    title: "Do justly, close to home",
    reference: "Micah 6:8",
    verse: "What doth the Lord require of thee, but to do justly, and to love mercy, and to walk humbly with thy God?",
    body: "Cities by the river needed fairness about water and disputes. A household needs the same in smaller ways: tell a need from a want, welcome a neighbor, keep your word.",
    lessonIds: ["HIST-G6-U1-L02", "CIV-G5-U1-L02"],
  },
  {
    weekday: 6,
    title: "Quiet at the table",
    reference: "Proverbs 17:1",
    verse: "Better is a dry morsel, and quietness therewith, than an house full of sacrifices with strife.",
    body: "Saturday does not need a performance. Soup and a peaceful table beat a perfect portfolio. Rest is part of the week, not a prize for finishing every box.",
    lessonIds: [],
  },
];

export const DEMO_EMAIL = "june.hale@demo.homebase.test";

export function lessonById(id: string): Lesson | undefined {
  return LESSONS.find((lesson) => lesson.id === id);
}
