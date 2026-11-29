export type CursorChapterId =
  | "hero"
  | "chapter-01"
  | "chapter-02"
  | "chapter-03"
  | "chapter-04"
  | "chapter-05"
  | "chapter-05-exhibition"
  | "chapter-06"
  | "chapter-07"
  | "chapter-08"
  | "chapter-09"
  | "chapter-10"
  | "chapter-11"
  | "chapter-12"
  | "archive"
  | "sanctuary"
  | `chapter-${string}`;

export interface EditorialPanel {
  id: string;
  num: string;
  counter: string;
  yearBadge?: string;
  contextTag?: string;
  indexLabel: string;
  wallLabel?: string;
  wallSubtitle?: string;
  wallMeta?: string;
  headlineBn?: string;
  headlineEn?: string;
  title: string;
  caption: string;
  fullStory?: string;
  src: string;
  aspect: number; // width / height
  isHeroScene?: boolean;
  heroSceneIndex?: number;
}

export const CHAPTER_01_PANELS: EditorialPanel[] = [
  {
    id: "ch01-1",
    num: "01",
    counter: "01 / 03",
    indexLabel: "Before Everything",
    title: "Before Everything",
    caption: "২০২০ · বয়স ১১, ইন্টারনেটের আগের শান্ত পৃথিবী।",
    src: "/story/ch01-1.jpg",
    aspect: 16 / 9,
  },
  {
    id: "ch01-2",
    num: "02",
    counter: "02 / 03",
    indexLabel: "Fever & The CD",
    title: "Fever & The CD",
    caption: "জ্বরের রাতে বাবার আনা Vice City-র প্রথম CD।",
    src: "/story/ch01-2.jpg",
    aspect: 4 / 3,
  },
  {
    id: "ch01-3",
    num: "03",
    counter: "03 / 03",
    indexLabel: "First World Unlocked",
    title: "First World Unlocked",
    caption: "বাবার ল্যাপটপে প্রথম গেম—সেখান থেকেই শুরু।",
    src: "/story/ch01-3.jpg",
    aspect: 9 / 16,
  },
];

export const CHAPTER_02_PANELS: EditorialPanel[] = [
  {
    id: "ch02-1",
    num: "01",
    counter: "01 / 03",
    yearBadge: "01 / 03 · 2020",
    indexLabel: "First WiFi",
    headlineBn: "প্রথম WiFi &",
    headlineEn: "The Door Opens",
    title: "প্রথম WiFi & The Door Opens",
    caption: "বাসায় প্রথম ইন্টারনেট—নতুন দুনিয়ার দরজা খুলে গেল।",
    fullStory:
      "২০২০ সালে আমাদের বাসায় প্রথম WiFi লাগানো হয়। তখন আমার বয়স মাত্র ১১ বছর। তার আগে ইন্টারনেট, ইউটিউব বা ফেসবুক সম্পর্কে আমার কোনো ধারণাই ছিল না—হঠাৎ করেই যেন পুরোনো ল্যাপটপের পর্দার ওপাশে এক নতুন পৃথিবীর দরজা খুলে গেল।",
    src: "/story/ch02-1.jpg",
    aspect: 16 / 9,
  },
  {
    id: "ch02-2",
    num: "02",
    counter: "02 / 03",
    yearBadge: "02 / 03 · 2020",
    indexLabel: "First YouTube",
    headlineBn: "Microsoft Edge-এ",
    headlineEn: "First YouTube",
    title: "Microsoft Edge-এ First YouTube",
    caption: "Microsoft Edge-এ প্রথমবার YouTube দেখে অবাক হয়ে গিয়েছিলাম।",
    fullStory:
      "প্রথমবার Microsoft Edge ব্রাউজার দিয়ে ইউটিউবে ঢুকেছিলাম। এত এত ভিন্ন ধরনের ভিডিও দেখে সত্যিই অবাক হয়ে গিয়েছিলাম—বিশ্বাসই হচ্ছিল না একটা স্ক্রিনের ভেতর এত কিছু থাকতে পারে।",
    src: "/story/ch02-2.jpg",
    aspect: 4 / 3,
  },
  {
    id: "ch02-3",
    num: "03",
    counter: "03 / 03",
    yearBadge: "03 / 03 · 2020",
    indexLabel: "My First Search",
    headlineBn: "ডোরেমন:",
    headlineEn: "My First Search",
    title: "ডোরেমন: My First Search",
    caption: "প্রথম সার্চ ছিল ডোরেমন—ওটাই ছিল ইউটিউবের শুরু।",
    fullStory:
      "একটা গান শোনার পর ইউটিউবের সার্চ বারে আমার প্রথম সার্চ ছিল 'Doraemon', কারণ ডোরেমন ছিল আমার সবচেয়ে প্রিয় কার্টুন। কয়েকটা এপিসোড দেখে সেদিনের মতো বন্ধ করলাম—ওটাই ছিল আমার ইউটিউব জীবনের প্রথম অভিজ্ঞতা।",
    src: "/story/ch02-3.jpg",
    aspect: 9 / 16,
  },
];

/** Chapter 03 Hero Scenes (3 primary scenes of The Gaming Era) */
export const CHAPTER_03_PANELS: EditorialPanel[] = [
  {
    id: "ch03-1",
    num: "01",
    counter: "01 / 03",
    contextTag: "2020 · CORONA LOCKDOWN",
    indexLabel: "Lockdown Silence",
    wallLabel: "01 · Lockdown Silence",
    wallSubtitle: "Corona Pandemic · 2020",
    wallMeta: "CHAPTER 03 · SCENE 01",
    title: "LOCKDOWN SILENCE",
    caption: "২০২০ · প্যানডেমিক লকডাউন, স্কুল বন্ধ আর অদ্ভুত নীরবতা।",
    fullStory:
      "তখনই পৃথিবীতে এল সবচেয়ে বড় প্যানডেমিক—করোনা ভাইরাস। স্কুল, কলেজ, মার্কেট সব বন্ধ হয়ে গেল, শুধু হাসপাতাল খোলা। স্কুল যেতে হচ্ছে না বলে তখন ছোট মনটা বেশ খুশিই ছিল।",
    src: "/story/ch03-1.jpg",
    aspect: 21 / 9,
    isHeroScene: true,
    heroSceneIndex: 0,
  },
  {
    id: "ch03-2",
    num: "02",
    counter: "02 / 03",
    contextTag: "2020 · CORONA LOCKDOWN",
    indexLabel: "Rafi Vai & Free Fire",
    wallLabel: "02 · Rafi Vai & Free Fire",
    wallSubtitle: "Watching Beside Rafi Vai",
    wallMeta: "CHAPTER 03 · SCENE 02",
    title: "RAFI VAI & FREE FIRE",
    caption: "বড়াব্বুতো ভাই রাফির পাশে বসে প্রথম Free Fire দেখা।",
    fullStory:
      "ওই সময় বাসায় আর গ্রামে সব ছেলেরা একটাই গেম নিয়ে মেতে ছিল—Free Fire। আমার বড়াব্বুতো ভাই রাফি যখনই খেলত, আমি ওর পাশে গিয়ে মুগ্ধ হয়ে খেলা দেখতাম।",
    src: "/story/ch03-2.jpg",
    aspect: 4 / 3,
    isHeroScene: true,
    heroSceneIndex: 1,
  },
  {
    id: "ch03-3",
    num: "03",
    counter: "03 / 03",
    contextTag: "2020 · CORONA LOCKDOWN",
    indexLabel: "BlueStacks on Laptop",
    wallLabel: "03 · BlueStacks on Laptop",
    wallSubtitle: "Father's Laptop · First Match",
    wallMeta: "CHAPTER 03 · SCENE 03",
    title: "BLUESTACKS ON LAPTOP",
    caption: "বাবার ল্যাপটপে BlueStacks দিয়ে নিজের প্রথম গেমিং অধ্যায়।",
    fullStory:
      "গেমটা এতটাই ভালো লেগে গেল যে শেষ পর্যন্ত নিজেই বাবার ল্যাপটপে BlueStacks দিয়ে Free Fire নামিয়ে ফেললাম। সেখান থেকেই শুরু হলো আমার নিয়মিত গেমিংয়ের অধ্যায়।",
    src: "/story/ch03-3.jpg",
    aspect: 9 / 16,
    isHeroScene: true,
    heroSceneIndex: 2,
  },
];

/**
 * Full 12-Exhibit 360° Sunlit Rotunda for Chapter 03 (strictly Chapters 01–03 imagery only, ZERO Ch04).
 * Slots 11 (-30°), 0 (0°), and 1 (+30°) are Chapter 03's 3 MAIN scenes right in front of the viewer
 * the moment you scroll from Chapter 02 into Chapter 03!
 */
export const CHAPTER_03_ROTUNDA_EXHIBITS: EditorialPanel[] = [
  // 0deg (Dead-center front): Chapter 03 Main Scene 02 — Rafi Vai & Free Fire
  CHAPTER_03_PANELS[1],
  // +30deg (Front-right): Chapter 03 Main Scene 03 — BlueStacks on Laptop
  CHAPTER_03_PANELS[2],
  // +60deg (Right foreground): Chapter 01 · Before Everything
  {
    ...CHAPTER_01_PANELS[0],
    id: "rot-ch01-1",
    wallLabel: "Ch 01 · Before Everything",
    wallSubtitle: "Quiet Days Before the Web",
    wallMeta: "CHAPTER 01 MEMORY",
    contextTag: "2020 · CHAPTER 01",
    fullStory:
      "২০২০ সাল—আমার বয়স তখন মাত্র ১১ বছর। ইন্টারনেট বা অনলাইন গেমিং তখনো আমার জীবনে আসেনি, ছিল শুধু শান্ত গ্রাম আর শৈশবের দিনগুলো।",
  },
  // +90deg: Chapter 01 · Fever & The CD
  {
    ...CHAPTER_01_PANELS[1],
    id: "rot-ch01-2",
    wallLabel: "Ch 01 · Fever & The CD",
    wallSubtitle: "Vice City CD from Baba",
    wallMeta: "CHAPTER 01 MEMORY",
    contextTag: "2020 · CHAPTER 01",
    fullStory:
      "জ্বরের রাতে বাবার আনা Vice City-র সেই সিডিটাই আমাকে প্রথম দেখিয়েছিল যে একটা স্ক্রিনের ভেতর পুরো একটা পৃথিবী লুকিয়ে থাকতে পারে।",
  },
  // +120deg: Chapter 01 · First World Unlocked
  {
    ...CHAPTER_01_PANELS[2],
    id: "rot-ch01-3",
    wallLabel: "Ch 01 · First World Unlocked",
    wallSubtitle: "Father's Laptop",
    wallMeta: "CHAPTER 01 MEMORY",
    contextTag: "2020 · CHAPTER 01",
    fullStory:
      "বাবার পুরোনো ল্যাপটপটাই ছিল আমার প্রথম গেমিং মেশিন—প্রথমে Vice City, তারপর ইন্টারনেট, আর ২০২০ লকডাউনে BlueStacks-এ Free Fire।",
  },
  // +150deg: Chapter 03 Main Scene 01 (2nd arc)
  {
    ...CHAPTER_03_PANELS[0],
    id: "rot-ch03-1-b",
  },
  // 180deg (Back center): Chapter 03 Main Scene 02 (2nd arc)
  {
    ...CHAPTER_03_PANELS[1],
    id: "rot-ch03-2-b",
  },
  // -150deg: Chapter 03 Main Scene 03 (2nd arc)
  {
    ...CHAPTER_03_PANELS[2],
    id: "rot-ch03-3-b",
  },
  // -120deg: Chapter 02 · First WiFi
  {
    ...CHAPTER_02_PANELS[0],
    id: "rot-ch02-1",
    wallLabel: "Ch 02 · First WiFi",
    wallSubtitle: "The Door Opens · 2020",
    wallMeta: "CHAPTER 02 MEMORY",
    contextTag: "2020 · CHAPTER 02",
  },
  // -90deg: Chapter 02 · First YouTube
  {
    ...CHAPTER_02_PANELS[1],
    id: "rot-ch02-2",
    wallLabel: "Ch 02 · First YouTube",
    wallSubtitle: "Microsoft Edge · 2020",
    wallMeta: "CHAPTER 02 MEMORY",
    contextTag: "2020 · CHAPTER 02",
  },
  // -60deg (Left foreground): Chapter 02 · My First Search
  {
    ...CHAPTER_02_PANELS[2],
    id: "rot-ch02-3",
    wallLabel: "Ch 02 · My First Search",
    wallSubtitle: "Doraemon on YouTube",
    wallMeta: "CHAPTER 02 MEMORY",
    contextTag: "2020 · CHAPTER 02",
  },
  // -30deg (Front-left): Chapter 03 Main Scene 01 — Lockdown Silence
  CHAPTER_03_PANELS[0],
];

export interface Chapter04Tape {
  id: string;
  num: string;
  counter: string;
  timelineLabel: string;
  metaLine: string;
  spineTitle: string;
  spineColor: string;
  title: string;
  isCrimson: boolean;
  fullStory: string;
  src: string;
  aspect: number;
}

export const CHAPTER_04_TAPES: Chapter04Tape[] = [
  {
    id: "ch04-1",
    num: "01",
    counter: "01 / 04 · CHAPTER 04",
    timelineLabel: "2021 · 01",
    metaLine: "2021 · JUST FOR FUN",
    spineTitle: "JUST FOR FUN",
    spineColor: "#1d1a1b",
    title: "Just For Fun",
    isCrimson: false,
    fullStory:
      "অন্যদের Free Fire ভিডিও দেখে আমি আর আমার বন্ধু জাহিদ মিলে চ্যানেল খোলার প্ল্যান করলাম। এডিট করতে পারতাম না, তাই রাফি ভাই এডিট করে দিত—কোনো বড় প্ল্যান ছিল না, শুধু মজার জন্যই শুরু হয়েছিল আমাদের প্রথম ইউটিউব চ্যানেল।",
    src: "/story/ch04-1.jpg",
    aspect: 1800 / 1013,
  },
  {
    id: "ch04-2",
    num: "02",
    counter: "02 / 04 · CHAPTER 04",
    timelineLabel: "02",
    metaLine: "2021 · AMMU'S GMAIL",
    spineTitle: "AMMU'S GMAIL",
    spineColor: "#241b1d",
    title: "Ammu's Gmail",
    isCrimson: false,
    fullStory:
      'তখন রাফি ভাইয়ের সাথে মিলে আম্মুর জন্য একটা জিমেইল খুলে আরেকটা চ্যানেল বানিয়েছিলাম। একদিন আম্মু টিভিতে "মিঠাই" সিরিয়ালের একটা এপিসোড মিস করলে ভাবলাম—Zee Bangla থেকে রেকর্ড করে আম্মুর চ্যানেলেই আপলোড করে দিই!',
    src: "/story/ch04-2.jpg",
    aspect: 1800 / 1351,
  },
  {
    id: "ch04-3",
    num: "03",
    counter: "03 / 04 · CHAPTER 04",
    timelineLabel: "03",
    metaLine: "2022 · STRIKE 03",
    spineTitle: "THREE STRIKES",
    spineColor: "#3a151a",
    title: "Three Unread Strikes",
    isCrimson: true,
    fullStory:
      "৫টার মতো এপিসোড আপলোড করেছিলাম। তখন YouTube Policy বা Gmail-এ ওয়ার্নিং চেক করা—কিচ্ছু বুঝতাম না। নীরবে পরপর ৩টা কপিরাইট স্ট্রাইক এসে জমল।",
    src: "/story/ch04-3.jpg",
    aspect: 1013 / 1800,
  },
  {
    id: "ch04-4",
    num: "04",
    counter: "04 / 04 · CHAPTER 04",
    timelineLabel: "2022 · 04",
    metaLine: "2022 · CHANNEL REMOVED",
    spineTitle: "REMOVED · 2022",
    spineColor: "#4b1219",
    title: "2022 · Channel Removed",
    isCrimson: true,
    fullStory:
      "চ্যানেলটা সরাসরি রিমুভ হয়ে গেল। তখন জানতামও না, ১৩ বছর বয়সে না বুঝে করা এই ছোট্ট ভুলটাই ৪ বছর পর আমার সবচেয়ে বড় স্বপ্নটাকে কেড়ে নেবে।",
    src: "/story/ch04-4.jpg",
    aspect: 1800 / 1013,
  },
];

export interface Chapter05Scene {
  id: string;
  num: string;
  switchLabel: string;
  captionBn: string;
  src: string;
}

export const CHAPTER_05_SCENES: Chapter05Scene[] = [
  {
    id: "ch05-1",
    num: "01",
    switchLabel: "01 · The Silence",
    captionBn: "দুই বছরের বিরতি—চ্যানেল রিমুভ হওয়ার পর নীরবে কেটে গেল সময়।",
    src: "/story/ch05-1.jpg",
  },
  {
    id: "ch05-2",
    num: "02",
    switchLabel: "02 · Still Alive",
    captionBn: "বাইরে থেকে সব থেমে থাকলেও ভেতরের স্বপ্নটা কখনো মরেনি।",
    src: "/story/ch05-2.jpg",
  },
];

export interface Chapter05Beat {
  id: string;
  eyebrow: string;
  title: string;
  storyBn: string;
  src: string;
  alt: string;
}

export const CHAPTER_05_EXHIBITION: Chapter05Beat[] = [
  {
    id: "ch05-beat-1",
    eyebrow: "01 / 02 · 2022–2024",
    title: "The Long Silence",
    storyBn:
      "২০২২-এ চ্যানেল রিমুভ হওয়ার পর পুরো দুই বছর আমি কনটেন্ট ক্রিয়েশন থেকে দূরে ছিলাম। বাইরে থেকে সবকিছু একদম থেমে গিয়েছিল—সময় কেটে গেল নীরবে।",
    src: "/story/ch05-1.jpg",
    alt: "The Long Silence — 2022 to 2024",
  },
  {
    id: "ch05-beat-2",
    eyebrow: "02 / 02 · STILL ALIVE",
    title: "The Ember Never Died",
    storyBn:
      "দুই বছর চুপ থাকলেও ভেতরের আগ্রহটা কখনো মরেনি। অন্ধকার ঘরে পুরোনো ল্যাপটপের দিকে তাকালেই মনে হতো—আবার ফিরতে হবে।",
    src: "/story/ch05-2.jpg",
    alt: "The Ember Never Died — Looking back at the old laptop",
  },
];

export interface Chapter06Beat {
  id: string;
  eyebrow: string;
  title: string;
  storyBn: string;
  src: string;
  alt: string;
}

export const CHAPTER_06_BEATS: Chapter06Beat[] = [
  {
    id: "ch06-1",
    eyebrow: "01 / 03 · MID 2024",
    title: "The Real Decision",
    storyBn:
      "দুই বছরের বিরতি শেষে ২০২৪-এর মাঝামাঝি ফাইনাল সিদ্ধান্ত নিলাম—আর শুধু মজার জন্য না, আমি একজন আসল YouTube Creator হব।",
    src: "/story/ch06-1.jpg",
    alt: "The Real Decision — Mid 2024",
  },
  {
    id: "ch06-2",
    eyebrow: "02 / 03 · FC MOBILE COMEBACK",
    title: "FC Mobile Comeback",
    storyBn:
      "তখন FC Mobile খেলতাম। বড়াব্বুতো ভাই ইশফাকের সাথে একটা প্ল্যান, আর জাহিদের সাথে আলাদা প্ল্যান করে আবার নতুন করে ভিডিও বানানো ও আপলোড শুরু করলাম।",
    src: "/story/ch06-2.jpg",
    alt: "FC Mobile Comeback — New plans with Ishfak and Zahid",
  },
  {
    id: "ch06-3",
    eyebrow: "03 / 03 · THE TURNING POINT",
    title: "No Card · One Phone Call",
    storyBn:
      "আগস্ট ২০২৪-এ VidIQ সম্পর্কে জানলাম। ভাবলাম এটা কিনলেই লাখ লাখ ভিউ আসবে! কিন্তু ফ্যামিলিতে কারো ইন্টারন্যাশনাল কার্ড ছিল না—তাই ফোন দিলাম প্রফেশনাল এডিটর জাবিদ ভাইকে।",
    src: "/story/ch06-3.jpg",
    alt: "No Card · One Phone Call — Calling Jabid Vai",
  },
];

export interface Chapter07Scene {
  id: string;
  num: string;
  counter: string;
  title: string;
  storyBn: string;
  src: string;
  alt: string;
}

export const CHAPTER_07_SCENES: Chapter07Scene[] = [
  {
    id: "ch07-1",
    num: "01",
    counter: "01 / 03",
    title: "First AI · ChatGPT",
    storyBn:
      "জাবিদ ভাই বললেন—VidIQ লাগবে না, ChatGPT দিয়েই ফ্রি SEO, টাইটেল আর ট্যাগ বের করা যায়। সেই প্রথম আমার জীবনে AI-এর প্রবেশ।",
    src: "/story/ch07-1.jpg",
    alt: "First AI · ChatGPT",
  },
  {
    id: "ch07-2",
    num: "02",
    counter: "02 / 03",
    title: "Down the AI Rabbit Hole",
    storyBn:
      "তারপর থেকে শুধু AI নিয়েই একের পর এক ভিডিও দেখা শুরু করলাম। প্রযুক্তির এই নতুন দুনিয়াটা আমাকে পুরোপুরি মুগ্ধ করে ফেলল।",
    src: "/story/ch07-2.jpg",
    alt: "Down the AI Rabbit Hole",
  },
  {
    id: "ch07-3",
    num: "03",
    counter: "03 / 03",
    title: "The Automation Spark · Fliki AI",
    storyBn:
      "তখনই চোখে পড়ল Fliki AI—যেটা নিজেই স্ক্রিপ্ট, ভয়েস আর ইমেজ দিয়ে পুরো ভিডিও বানিয়ে দেয়। মাথায় এল একদম নতুন একটা চ্যানেলের আইডিয়া।",
    src: "/story/ch07-3.jpg",
    alt: "The Automation Spark · Fliki AI",
  },
];

export interface Chapter08Scene {
  id: string;
  num: string;
  counter: string;
  title: string;
  storyBn: string;
  src: string;
  alt: string;
  aspect: number;
}

export const CHAPTER_08_SCENES: Chapter08Scene[] = [
  {
    id: "ch08-1",
    num: "01",
    counter: "01 / 03",
    title: "First Paid AI · Limited Credits",
    storyBn:
      '"Untold Expedition" চ্যানেল খুলে জাবিদ ভাইয়ের মাধ্যমে জীবনের প্রথম পেইড AI কিনলাম। ভেবেছিলাম আনলিমিটেড ভিডিও হবে—পরে দেখি ক্রেডিট লিমিটেড!',
    src: "/story/ch08-1.jpg",
    alt: "First Paid AI · Limited Credits",
    aspect: 1800 / 1351,
  },
  {
    id: "ch08-2",
    num: "02",
    counter: "02 / 03",
    title: "Every Credit Counted",
    storyBn:
      "একটা ক্রেডিটও নষ্ট না করে খুব যত্ন নিয়ে প্রায় ৩০টার মতো ভিডিও বানালাম আর ধীরে ধীরে আপলোড করলাম।",
    src: "/story/ch08-2.jpg",
    alt: "Every Credit Counted",
    aspect: 1800 / 1013,
  },
  {
    id: "ch08-3",
    num: "03",
    counter: "03 / 03",
    title: "30K Views & 200 Subs",
    storyBn:
      "জীবনে প্রথমবার ২০০ সাবস্ক্রাইবার আর ৩০,০০০ ভিউ! মনটা আনন্দে ভরে গিয়েছিল—কিন্তু ক্রেডিট শেষ হওয়ায় চ্যানেলটা প্রায় ১ বছর বন্ধ থাকল।",
    src: "/story/ch08-3.jpg",
    alt: "30K Views & 200 Subs",
    aspect: 1013 / 1800,
  },
];

export interface Chapter09Beat {
  id: string;
  eyebrow: string;
  title: string;
  isGoldClimax?: boolean;
  storyBn: string;
  src: string;
  alt: string;
}

export const CHAPTER_09_BEATS: Chapter09Beat[] = [
  {
    id: "ch09-1",
    eyebrow: "01 / 03 · 2025",
    title: "SSC & Different Paths",
    storyBn:
      "২০২৫-এ SSC এক্সামের জন্য সব থামল। এদিকে জাহিদের সাথে প্ল্যানগুলো এক্সিকিউট হচ্ছিল না—ও TikTok-এ চলে গেল, আর ইশফাক প্রথম ভিডিওতেই MrBeast লেভেল চাইতে গিয়ে শুরুই করল না।",
    src: "/story/ch09-1.jpg",
    alt: "SSC & Different Paths — 2025",
  },
  {
    id: "ch09-2",
    eyebrow: "02 / 03 · WALKING SOLO",
    title: "Building Alone",
    storyBn:
      "বড় কোনো সাফল্য না পাওয়ার পরও আমার মোটিভেশন কখনো শেষ হয়নি। রাগ করেই ঠিক করলাম—কারো অপেক্ষা না করে AI-এর হেল্প নিয়ে একাই বানাব।",
    src: "/story/ch09-2.jpg",
    alt: "Building Alone — Walking Solo",
  },
  {
    id: "ch09-3",
    eyebrow: "03 / 03 · FIRST MONETIZATION",
    title: "Dark Reels · Monetized",
    isGoldClimax: true,
    storyBn:
      "পুরোনো Untold Expedition-এর নাম পাল্টে রাখলাম 'Dark Reels'। হিন্দি AI ভয়েসে মুভি এক্সপ্লেনেশন দিয়ে অল্প কিছু ভিডিওতেই চ্যানেল Monetize করে ফেললাম!",
    src: "/story/ch09-3.jpg",
    alt: "Dark Reels · Monetized — First Monetization",
  },
];

export interface Chapter10Beat {
  id: string;
  counter: string;
  telemetry: string;
  title: string;
  isGoldClimax?: boolean;
  storyBn: string;
  src: string;
  alt: string;
  orientation: "landscape" | "portrait";
}

export const CHAPTER_10_BEATS: Chapter10Beat[] = [
  {
    id: "ch10-1",
    counter: "01 / 04",
    telemetry: "SETUP · MAC MINI M4",
    title: "Dhaka & Mac Mini M4",
    storyBn:
      "হিন্দি চ্যানেলে RPM কম হওয়ায় বড় কিছু করার সিদ্ধান্ত নিলাম। ২০২৬-এ ইশফাক আর ওর বাবার সাথে ঢাকা গিয়ে আপুর বাসায় ১ সপ্তাহ থেকে কিনে আনলাম পাওয়ারফুল Mac Mini M4।",
    src: "/story/ch10-1.jpg",
    alt: "Dhaka & Mac Mini M4 — Chapter 10 Scene 01",
    orientation: "landscape",
  },
  {
    id: "ch10-2",
    counter: "02 / 04",
    telemetry: "VIDEO 01 · 5,000 VIEWS",
    title: "Day One · 5K Views",
    storyBn:
      'সেপ্টেম্বর ২০২৬—১ দিনেই "Ai Spoiler" চ্যানেল সেটআপ করে ইংলিশ AI ভয়েসে প্রথম টিউটোরিয়াল ছাড়লাম। প্রথম ভিডিওতেই ৫,০০০ ভিউ! উত্তেজনায় চোখ চকচক করছিল।',
    src: "/story/ch10-2.jpg",
    alt: "Day One · 5K Views — Chapter 10 Scene 02",
    orientation: "portrait",
  },
  {
    id: "ch10-3",
    counter: "03 / 04",
    telemetry: "LOCK-IN · 30 DAYS",
    title: "30 Days Locked In",
    storyBn:
      "পুরো ১ মাস বাড়ি থেকে বের হইনি। একদম লক-ইন হয়ে দিন-রাত শুধু কোয়ালিটি ভিডিও বানিয়ে গেছি।",
    src: "/story/ch10-3.jpg",
    alt: "30 Days Locked In — Chapter 10 Scene 03",
    orientation: "landscape",
  },
  {
    id: "ch10-4",
    counter: "04 / 04",
    telemetry: "15 VIDEOS · 5,000 SUBS · 5 AI BRANDS",
    title: "5K Subs & 5 AI Brands",
    isGoldClimax: true,
    storyBn:
      "মাত্র ১৫টা ভিডিওতেই ১ মাসে ৫,০০০ সাবস্ক্রাইবার! বড় বড় AI কোম্পানি থেকে কোল্যাব মেইল আসতে শুরু করল—৫টা ব্র্যান্ডের সাথে ইন্টিগ্রেটেড ও ডেডিকেটেড ভিডিও করলাম। স্বপ্নের একদম কাছাকাছি ছিলাম।",
    src: "/story/ch10-4.jpg",
    alt: "5K Subs & 5 AI Brands — Chapter 10 Scene 04",
    orientation: "portrait",
  },
];

export interface Chapter11Beat {
  id: string;
  eyebrow: string;
  title: string;
  storyBn: string;
  src: string;
  alt: string;
  isClimax?: boolean;
}

export const CHAPTER_11_BEATS: Chapter11Beat[] = [
  {
    id: "ch11-1",
    eyebrow: "01 / 03 · 9:00 PM",
    title: "One Refresh",
    storyBn:
      "সকালে একটা ভিডিও আপলোড করে সারাদিন আর চেক করিনি। রাত ৯টার দিকে ভিউ কেমন হচ্ছে দেখতে ঢুকলাম YouTube Studio-তে।",
    src: "/story/ch11-1.jpg",
    alt: "One Refresh — Checking YouTube Studio at 9:00 PM",
  },
  {
    id: "ch11-2",
    eyebrow: "02 / 03 · NOVEMBER 2026",
    title: "YOUR CHANNEL HAS BEEN REMOVED",
    storyBn:
      "স্টুডিওর ভেতরে থাকতে থাকতেই হঠাৎ পেজটা রিফ্রেশ হলো—চোখের সামনে ভেসে উঠল: 'Your Channel Has Been Removed.' এক সেকেন্ডে সব স্তব্ধ হয়ে গেল।",
    src: "/story/ch11-2.jpg",
    alt: "Your Channel Has Been Removed — Everything Disappeared",
    isClimax: true,
  },
  {
    id: "ch11-3",
    eyebrow: "03 / 03 · THE 2022 CONNECTION",
    title: "Circumvention Policy",
    storyBn:
      "অনেক রিসার্চ করে জানলাম কারণটা—Circumvention Policy। ১৩ বছর বয়সে আম্মুর জিমেইলে মিঠাই আপলোড করার সেই পুরোনো স্ট্রাইকের কানেকশন পেয়ে এত কষ্টের চ্যানেলটা সরিয়ে দেওয়া হলো।",
    src: "/story/ch11-3.jpg",
    alt: "Circumvention Policy — The 2022 Connection",
  },
];

export interface Chapter12Beat {
  id: string;
  eyebrow: string;
  title: string;
  storyBn: string;
  src: string;
  alt: string;
}

export const CHAPTER_12_BEATS: Chapter12Beat[] = [
  {
    id: "ch12-1",
    eyebrow: "01 / 03 · CLARITY",
    title: "Channel Gone, Skill Remains",
    storyBn:
      "কষ্ট লাগছে, খুব কষ্ট। আবার একদম শূন্য থেকে শুরু করতে হচ্ছে—কিন্তু আমি হার মানিনি। চ্যানেল ডিলিট করা যায়, আমার শেখা স্কিল কেউ ডিলিট করতে পারবে না।",
    src: "/story/ch12-1.jpg",
    alt: "Channel Gone, Skill Remains — Chapter 12 Scene 01",
  },
  {
    id: "ch12-2",
    eyebrow: "02 / 03 · REBUILD",
    title: "New Blueprint With Ishfak",
    storyBn:
      "এখন আমি আর ইশফাক মিলে একদম নতুন, আরও স্মার্ট একটা মাস্টার প্ল্যান বানিয়েছি—সেই পথেই আবার সামনে এগোচ্ছি।",
    src: "/story/ch12-2.jpg",
    alt: "New Blueprint With Ishfak — Chapter 12 Scene 02",
  },
  {
    id: "ch12-3",
    eyebrow: "03 / 03 · STILL RISING",
    title: "Zero Is Not The End",
    storyBn:
      "এখন পর্যন্ত আমার গল্প এটাই। সামনে জীবনে যা যা নতুন ঘটবে, প্রতিটা জয় আর অধ্যায় এই ওয়েবসাইটেই যুক্ত হতে থাকবে।",
    src: "/story/ch12-3.jpg",
    alt: "Zero Is Not The End — Chapter 12 Scene 03",
  },
];
