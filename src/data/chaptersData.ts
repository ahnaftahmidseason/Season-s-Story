export type CursorZone =
  | "hero"
  | "ch01"
  | "ch02"
  | "ch03"
  | "ch04"
  | "ch05"
  | "ch06"
  | "ch07"
  | "ch08"
  | "ch09"
  | "ch10"
  | "ch11"
  | "ch12"
  | "outro";

export interface StoryPanel {
  id: string;
  src: string;
  aspect: "16:9" | "4:5" | "9:16" | "21:9";
  title: string;
  story: string;
  statLabel?: string;
}

export interface ChapterData {
  id: string;
  num: string;
  slug: CursorZone;
  titleEn: string;
  titleBn: string;
  year: string;
  bgColor: string;
  accentColor: string;
  panels: StoryPanel[];
}

export const HERO_CONFIG = {
  portraitImage: "/images/man-portrait.png?v=2",
  bengaliTitle: "আমার গল্প",
};

export const OUTRO_CONFIG = {
  videoSrc: "/videos/dark-teal-water.mp4", // Easily swappable to "/videos/outro.mp4"
  topBgColor: "#071619",
  eyebrow: "LIVING ARCHIVE",
  headlineBn: "গল্প এখনো চলছে",
  headlineEn: "STILL FLOWING",
  closingNote:
    "প্রতিটা শুরু, প্রতিটা হোঁচট, আর সামনে আসা প্রতিটি নতুন অধ্যায় এখানেই যুক্ত হতে থাকবে।",
  nextMarker: "Next Chapter · Coming Soon",
};

export const CHAPTERS_DATA: ChapterData[] = [
  {
    id: "chapter-01",
    num: "01",
    slug: "ch01",
    titleEn: "Before Everything",
    titleBn: "সব শুরুর আগে",
    year: "2020",
    bgColor: "#0B0D12",
    accentColor: "#f2b866",
    panels: [
      {
        id: "ch01-1",
        src: "/story/ch01-1.jpg",
        aspect: "16:9",
        title: "২০২০ · ইন্টারনেটের আগের পৃথিবী",
        story:
          "২০২০ সালের কোনো এক মাসে আমাদের বাসায় প্রথম WiFi আসে। তখন আমার বয়স মাত্র ১১ বছর। তার আগে YouTube, Facebook—ইন্টারনেটের এই বিশাল দুনিয়া সম্পর্কে আমার কোনো ধারণাই ছিল না।",
      },
      {
        id: "ch01-2",
        src: "/story/ch01-2.jpg",
        aspect: "4:5",
        title: "একটা জ্বরের রাত, আর বাবার আনা CD",
        story:
          "বাসায় শুধু বাবার একটা ল্যাপটপ ছিল। একদিন আমার জ্বর ছিল—আমাকে ভালো ফিল করানোর জন্য বাবা সেদিন রাতে Vice City গেমের একটা CD এনে ল্যাপটপে ইন্সটল করে দিলেন।",
      },
      {
        id: "ch01-3",
        src: "/story/ch01-3.jpg",
        aspect: "9:16",
        title: "First World Unlocked",
        story:
          "ছোট থেকেই গেম আমার সবচেয়ে প্রিয় ছিল। সেদিন প্রথমবার ল্যাপটপে গেম খেললাম—জ্বর ভুলে গেলাম, আর Vice City হয়ে গেল আমার প্রথম ভালোবাসা।",
      },
    ],
  },
  {
    id: "chapter-02",
    num: "02",
    slug: "ch02",
    titleEn: "Discovering the Internet",
    titleBn: "ইন্টারনেটের প্রথম দরজা",
    year: "2020",
    bgColor: "#07111A",
    accentColor: "#38bdf8",
    panels: [
      {
        id: "ch02-1",
        src: "/story/ch02-1.jpg",
        aspect: "16:9",
        title: "প্রথম WiFi · The Door Opens",
        story:
          "বাসায় WiFi লাগানোর পর প্রথমবার ইন্টারনেটের দরজা খুলে গেল। একদম নতুন একটা দুনিয়া তখন আমার পুরোনো ল্যাপটপের স্ক্রিনের ঠিক ওপাশেই অপেক্ষা করছিল।",
      },
      {
        id: "ch02-2",
        src: "/story/ch02-2.jpg",
        aspect: "4:5",
        title: "Microsoft Edge-এ প্রথম YouTube",
        story:
          "Microsoft Edge দিয়ে প্রথমবার YouTube-এ ঢুকলাম। এত এত ভিডিও দেখে সত্যিই অবাক হয়ে গিয়েছিলাম—মনে হচ্ছিল চোখের সামনে অসীম এক জগত খুলে গেছে।",
      },
      {
        id: "ch02-3",
        src: "/story/ch02-3.jpg",
        aspect: "9:16",
        title: "ডোরেমন · My Very First Search",
        story:
          'একটা গান শোনার পর আমার প্রথম সার্চ ছিল "Doraemon"—কারণ ডোরেমন ছিল আমার সবচেয়ে প্রিয় কার্টুন। কয়েকটা এপিসোড দেখে সেদিনের মতো বন্ধ করলাম। ওটাই ছিল আমার YouTube-এর প্রথম অভিজ্ঞতা।',
      },
    ],
  },
  {
    id: "chapter-03",
    num: "03",
    slug: "ch03",
    titleEn: "The Gaming Era",
    titleBn: "লকডাউন ও গেমিং অধ্যায়",
    year: "2020",
    bgColor: "#110D0A",
    accentColor: "#fb923c",
    panels: [
      {
        id: "ch03-1",
        src: "/story/ch03-1.jpg",
        aspect: "21:9",
        title: "২০২০ · Lockdown Silence",
        story:
          "তখনই এল পৃথিবীর সবচেয়ে বড় প্যানডেমিক—করোনা। স্কুল, কলেজ, মার্কেট সব বন্ধ, শুধু হাসপাতাল খোলা। স্কুল যেতে হচ্ছে না বলে তখন আমি বেশ খুশিই ছিলাম।",
      },
      {
        id: "ch03-2",
        src: "/story/ch03-2.jpg",
        aspect: "4:5",
        title: "রাফি ভাই & Free Fire",
        story:
          "গ্রামের ছেলেরা তখন একটা গেম নিয়ে পাগল—Free Fire। আমার বড়াব্বুতো ভাই রাফি যখনই খেলত, আমি ওর পাশে বসে মুগ্ধ হয়ে দেখতাম।",
      },
      {
        id: "ch03-3",
        src: "/story/ch03-3.jpg",
        aspect: "9:16",
        title: "BlueStacks on Laptop",
        story:
          "অবশেষে নিজেই ল্যাপটপে BlueStacks দিয়ে Free Fire নামিয়ে ফেললাম। সেখান থেকেই শুরু হলো প্রতিদিন গেম খেলার এক নতুন অধ্যায়।",
      },
    ],
  },
  {
    id: "chapter-04",
    num: "04",
    slug: "ch04",
    titleEn: "My First YouTube Channel",
    titleBn: "প্রথম চ্যানেল ও ৩টি স্ট্রাইক",
    year: "2021–2022",
    bgColor: "#14090A",
    accentColor: "#ef4444",
    panels: [
      {
        id: "ch04-1",
        src: "/story/ch04-1.jpg",
        aspect: "16:9",
        title: "প্রথম চ্যানেল · Just For Fun",
        story:
          "অন্যদের Free Fire ভিডিও দেখে আমি আর আমার বন্ধু জাহিদ মিলে চ্যানেল খোলার প্ল্যান করলাম। এডিট করতে পারতাম না, তাই রাফি ভাই এডিট করে দিত—কোনো বড় প্ল্যান ছিল না, শুধু মজার জন্য শুরু।",
      },
      {
        id: "ch04-2",
        src: "/story/ch04-2.jpg",
        aspect: "4:5",
        title: "আম্মুর জিমেইল · An Innocent Idea",
        story:
          'তখন আম্মুর জিমেইল দিয়ে আরেকটা চ্যানেল খুলেছিলাম। একদিন আম্মু টিভিতে "মিঠাই" সিরিয়ালের একটা এপিসোড মিস করলে আমি ভাবলাম—Zee Bangla থেকে রেকর্ড করে আম্মুর চ্যানেলেই আপলোড করি!',
      },
      {
        id: "ch04-3",
        src: "/story/ch04-3.jpg",
        aspect: "9:16",
        title: "৩টি অজানা Copyright Strikes",
        story:
          "৫টার মতো এপিসোড আপলোড করেছিলাম। YouTube Policy বা Gmail-এ ওয়ার্নিং চেক করা—কিচ্ছু বুঝতাম না। পরপর ৩টা কপিরাইট স্ট্রাইক এসে জমল নীরবে।",
      },
      {
        id: "ch04-4",
        src: "/story/ch04-4.jpg",
        aspect: "16:9",
        title: "২০২২ · Channel Removed",
        story:
          "চ্যানেলটা রিমুভ হয়ে গেল। তখন জানতামও না, ১৩ বছর বয়সে না জেনে করা এই ছোট্ট ভুলটাই ৪ বছর পর আমার সবচেয়ে বড় স্বপ্নটাকে ধাক্কা দেবে।",
      },
    ],
  },
  {
    id: "chapter-05",
    num: "05",
    slug: "ch05",
    titleEn: "Two Years Away",
    titleBn: "নীরব দুই বছর",
    year: "2022–2024",
    bgColor: "#0A0B0D",
    accentColor: "#9ca3af",
    panels: [
      {
        id: "ch05-1",
        src: "/story/ch05-1.jpg",
        aspect: "9:16",
        title: "দুই বছরের বিরতি · 2022–2024",
        story:
          "২০২২-এ চ্যানেল রিমুভ হওয়ার পর পুরো দুই বছর আমি কনটেন্ট ক্রিয়েশন থেকে দূরে ছিলাম। সময় কেটে গেল নীরবে।",
      },
      {
        id: "ch05-2",
        src: "/story/ch05-2.jpg",
        aspect: "16:9",
        title: "স্বপ্নটা তখনো বেঁচে ছিল",
        story:
          "বাইরে থেকে সব থেমে থাকলেও ভেতরের আগ্রহটা কখনো মরেনি। ২০২৪-এর মাঝামাঝি আবার সেই তাগিদটা ফিরে এল।",
      },
    ],
  },
  {
    id: "chapter-06",
    num: "06",
    slug: "ch06",
    titleEn: "The Second Beginning",
    titleBn: "দ্বিতীয় শুরু",
    year: "2024",
    bgColor: "#071210",
    accentColor: "#2dd4bf",
    panels: [
      {
        id: "ch06-1",
        src: "/story/ch06-1.jpg",
        aspect: "9:16",
        title: "WHY NOT ME? · Creator Mode",
        story:
          "২০২৪-এর মাঝামাঝি ফাইনাল সিদ্ধান্ত নিলাম—আর শুধু মজার জন্য না, আমি একজন আসল YouTube Creator হব।",
      },
      {
        id: "ch06-2",
        src: "/story/ch06-2.jpg",
        aspect: "16:9",
        title: "FC Mobile Comeback",
        story:
          "তখন FC Mobile খেলতাম। বড়াব্বুতো ভাই ইশফাকের সাথে একটা প্ল্যান, আর জাহিদের সাথে আলাদা প্ল্যান করে আবার নতুন করে ভিডিও বানানো ও আপলোড শুরু করলাম।",
      },
      {
        id: "ch06-3",
        src: "/story/ch06-3.jpg",
        aspect: "4:5",
        title: "No International Card · একটা ফোন কল",
        story:
          "আগস্ট ২০২৪-এ VidIQ সম্পর্কে জানলাম। ভাবলাম এটা কিনলেই লাখ লাখ ভিউ আসবে! কিন্তু ফ্যামিলিতে কারো ইন্টারন্যাশনাল কার্ড ছিল না—তাই ফোন দিলাম প্রফেশনাল এডিটর জাবিদ ভাইকে।",
      },
    ],
  },
  {
    id: "chapter-07",
    num: "07",
    slug: "ch07",
    titleEn: "Discovering AI",
    titleBn: "AI-এর সাথে প্রথম পরিচয়",
    year: "2024",
    bgColor: "#060F17",
    accentColor: "#22d3ee",
    panels: [
      {
        id: "ch07-1",
        src: "/story/ch07-1.jpg",
        aspect: "16:9",
        title: "প্রথম AI · ChatGPT",
        story:
          "জাবিদ ভাই বললেন—VidIQ লাগবে না, ChatGPT দিয়েই ফ্রি SEO, টাইটেল আর ট্যাগ বের করা যায়। সেই প্রথম আমার জীবনে AI-এর প্রবেশ।",
      },
      {
        id: "ch07-2",
        src: "/story/ch07-2.jpg",
        aspect: "9:16",
        title: "Down the AI Rabbit Hole",
        story:
          "তারপর থেকে শুধু AI নিয়েই ভিডিও দেখা শুরু করলাম। প্রযুক্তির এই নতুন দুনিয়াটা আমাকে পুরোপুরি টেনে নিল।",
      },
      {
        id: "ch07-3",
        src: "/story/ch07-3.jpg",
        aspect: "4:5",
        title: "The Automation Spark · Fliki AI",
        story:
          "তখনই চোখে পড়ল Fliki AI—যেটা নিজেই স্ক্রিপ্ট, ভয়েস আর ইমেজ দিয়ে পুরো ভিডিও বানিয়ে দেয়। মাথায় এল একদম নতুন একটা চ্যানেলের আইডিয়া।",
      },
    ],
  },
  {
    id: "chapter-08",
    num: "08",
    slug: "ch08",
    titleEn: "Untold Expedition",
    titleBn: "আনটোল্ড এক্সপিডিশন",
    year: "2024",
    bgColor: "#140F08",
    accentColor: "#f59e0b",
    panels: [
      {
        id: "ch08-1",
        src: "/story/ch08-1.jpg",
        aspect: "4:5",
        title: "First Paid AI · Limited Credits",
        story:
          '"Untold Expedition" নামে নতুন চ্যানেল খুলে জাবিদ ভাইয়ের মাধ্যমে জীবনের প্রথম পেইড AI কিনলাম। ভেবেছিলাম আনলিমিটেড ভিডিও হবে—পরে দেখি ক্রেডিট লিমিটেড!',
      },
      {
        id: "ch08-2",
        src: "/story/ch08-2.jpg",
        aspect: "16:9",
        title: "৩০টি ভিডিও · Every Credit Counted",
        story:
          "একটা ক্রেডিটও নষ্ট না করে খুব যত্ন নিয়ে প্রায় ৩০টার মতো ভিডিও বানালাম আর ধীরে ধীরে আপলোড করলাম।",
      },
      {
        id: "ch08-3",
        src: "/story/ch08-3.jpg",
        aspect: "9:16",
        title: "প্রথম সাফল্য · 200 Subs & 30K Views",
        story:
          "জীবনে প্রথমবার কোনো চ্যানেলে ২০০ সাবস্ক্রাইবার আর ৩০,০০০ ভিউ পেলাম! মনটা আনন্দে ভরে গিয়েছিল—কিন্তু ক্রেডিট শেষ হওয়ায় চ্যানেলটা প্রায় ১ বছর বন্ধ থাকল।",
      },
    ],
  },
  {
    id: "chapter-09",
    num: "09",
    slug: "ch09",
    titleEn: "Learning to Build Alone",
    titleBn: "একা লড়াই ও ডার্ক রিলস",
    year: "2025",
    bgColor: "#0D0C0A",
    accentColor: "#eab308",
    panels: [
      {
        id: "ch09-1",
        src: "/story/ch09-1.jpg",
        aspect: "16:9",
        title: "২০২৫ · SSC & Different Paths",
        story:
          "২০২৫-এ SSC এক্সামের জন্য সব থামল। এদিকে জাহিদের সাথে প্ল্যানগুলো এক্সিকিউট হচ্ছিল না—ও TikTok-এ চলে গেল, আর ইশফাক প্রথম ভিডিওতেই MrBeast লেভেল চাইতে গিয়ে শুরুই করল না।",
      },
      {
        id: "ch09-2",
        src: "/story/ch09-2.jpg",
        aspect: "9:16",
        title: "একা লড়াই · Building Alone",
        story:
          "বড় কোনো সাফল্য না পাওয়ার পরও আমার মোটিভেশন কখনো শেষ হয়নি। রাগ করেই ঠিক করলাম—কারো অপেক্ষা না করে AI-এর হেল্প নিয়ে একাই বানাব।",
      },
      {
        id: "ch09-3",
        src: "/story/ch09-3.jpg",
        aspect: "16:9",
        title: "Dark Reels · প্রথম মনিটাইজেশন",
        story:
          'পুরোনো Untold Expedition-এর নাম পাল্টে রাখলাম "Dark Reels"। হিন্দি AI ভয়েসে মুভি এক্সপ্লেনেশন দিয়ে অল্প কিছু ভিডিওতেই চ্যানেল Monetize করে ফেললাম!',
      },
    ],
  },
  {
    id: "chapter-10",
    num: "10",
    slug: "ch10",
    titleEn: "The AI Spoiler Era",
    titleBn: "এআই স্পয়লার অধ্যায়",
    year: "2026",
    bgColor: "#100B08",
    accentColor: "#f5c451",
    panels: [
      {
        id: "ch10-1",
        src: "/story/ch10-1.jpg",
        aspect: "16:9",
        title: "ঢাকা ট্রিপ · Mac Mini M4",
        story:
          "হিন্দি চ্যানেলে RPM কম হওয়ায় বড় কিছু করার সিদ্ধান্ত নিলাম। ২০২৬-এ ইশফাক আর ওর বাবার সাথে ঢাকা গিয়ে আপুর বাসায় ১ সপ্তাহ থেকে কিনে আনলাম পাওয়ারফুল Mac Mini M4।",
        statLabel: "MAC MINI M4",
      },
      {
        id: "ch10-2",
        src: "/story/ch10-2.jpg",
        aspect: "9:16",
        title: "Ai Spoiler · Day One",
        story:
          'সেপ্টেম্বর ২০২৬—১ দিনেই "Ai Spoiler" চ্যানেল সেটআপ করে ইংলিশ AI ভয়েসে প্রথম টিউটোরিয়াল ছাড়লাম। প্রথম ভিডিওতেই ৫,০০০ ভিউ! উত্তেজনায় চোখ চকচক করছিল।',
        statLabel: "5K FIRST VIDEO",
      },
      {
        id: "ch10-3",
        src: "/story/ch10-3.jpg",
        aspect: "16:9",
        title: "১ মাস লক-ইন · No Days Off",
        story:
          "পুরো ১ মাস বাড়ি থেকে বের হইনি। একদম লক-ইন হয়ে দিন-রাত শুধু কোয়ালিটি ভিডিও বানিয়ে গেছি।",
        statLabel: "30 DAYS LOCK-IN",
      },
      {
        id: "ch10-4",
        src: "/story/ch10-4.jpg",
        aspect: "9:16",
        title: "১৫ ভিডিও · 5K Subs · 5 AI Brands",
        story:
          "মাত্র ১৫টা ভিডিওতেই ১ মাসে ৫,০০০ সাবস্ক্রাইবার! বড় বড় AI কোম্পানি থেকে কোল্যাব মেইল আসতে শুরু করল—৫টা ব্র্যান্ডের সাথে ইন্টিগ্রেটেড ও ডেডিকেটেড ভিডিও করলাম। স্বপ্নের একদম কাছাকাছি ছিলাম।",
        statLabel: "15 VIDEOS · 5K SUBS · 5 BRANDS",
      },
    ],
  },
  {
    id: "chapter-11",
    num: "11",
    slug: "ch11",
    titleEn: "Everything Disappeared",
    titleBn: "রাত ৯টায় সব স্তব্ধ",
    year: "9:00 PM",
    bgColor: "#160507",
    accentColor: "#ff3b4e",
    panels: [
      {
        id: "ch11-1",
        src: "/story/ch11-1.jpg",
        aspect: "16:9",
        title: "রাত ৯:০০ টা · One Refresh",
        story:
          "সকালে একটা ভিডিও আপলোড করে সারাদিন আর চেক করিনি। রাত ৯টার দিকে ভিউ কেমন হচ্ছে দেখতে ঢুকলাম YouTube Studio-তে।",
      },
      {
        id: "ch11-2",
        src: "/story/ch11-2.jpg",
        aspect: "21:9",
        title: 'সব শেষ · "Your Channel Has Been Removed"',
        story:
          'স্টুডিওর ভেতরে থাকতে থাকতেই হঠাৎ পেজটা রিফ্রেশ হলো—চোখের সামনে ভেসে উঠল: "Your Channel Has Been Removed." এক সেকেন্ডে সব স্তব্ধ হয়ে গেল।',
      },
      {
        id: "ch11-3",
        src: "/story/ch11-3.jpg",
        aspect: "9:16",
        title: "২০২২-এর ভুল · Circumvention Policy",
        story:
          "অনেক রিসার্চ করে জানলাম কারণটা—Circumvention Policy। ১৩ বছর বয়সে আম্মুর জিমেইলে মিঠাই আপলোড করার সেই পুরোনো স্ট্রাইকের কানেকশন পেয়ে এত কষ্টের চ্যানেলটা সরিয়ে দেওয়া হলো।",
      },
    ],
  },
  {
    id: "chapter-12",
    num: "12",
    slug: "ch12",
    titleEn: "Zero Is Not The End",
    titleBn: "শূন্য মানেই শেষ নয়",
    year: "NOW",
    bgColor: "#071619",
    accentColor: "#2dd4bf",
    panels: [
      {
        id: "ch12-1",
        src: "/story/ch12-1.jpg",
        aspect: "16:9",
        title: "চ্যানেল গেছে, স্কিল যায়নি",
        story:
          "কষ্ট লাগছে, খুব কষ্ট। আবার একদম শূন্য থেকে শুরু করতে হচ্ছে—কিন্তু আমি হার মানিনি। চ্যানেল ডিলিট করা যায়, আমার শেখা স্কিল কেউ ডিলিট করতে পারবে না।",
      },
      {
        id: "ch12-2",
        src: "/story/ch12-2.jpg",
        aspect: "4:5",
        title: "ইশফাকের সাথে নতুন প্ল্যান",
        story:
          "এখন আমি আর ইশফাক মিলে একদম নতুন, আরও স্মার্ট একটা মাস্টার প্ল্যান বানিয়েছি—সেই পথেই আবার সামনে এগোচ্ছি।",
      },
      {
        id: "ch12-3",
        src: "/story/ch12-3.jpg",
        aspect: "9:16",
        title: "শূন্য থেকে আবার · Not The End",
        story:
          "এখন পর্যন্ত আমার গল্প এটাই। সামনে জীবনে যা যা নতুন ঘটবে, প্রতিটা জয় আর অধ্যায় এই ওয়েবসাইটেই যুক্ত হতে থাকবে।",
      },
    ],
  },
];
