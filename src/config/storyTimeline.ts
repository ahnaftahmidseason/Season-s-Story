export interface ComicSceneItem {
  id: string;
  index: string;
  year: string;
  badge: string;
  headlineBn: string;
  headlineEn: string;
  story: string;
  image: string;
  liveVideo?: string;
  accentHex: string;
}

export interface ArchiveMilestoneItem {
  id: string;
  date: string;
  tag: string;
  titleBn: string;
  titleEn: string;
  note: string;
  status: "active" | "upcoming";
}

export const HERO_MEDIA = {
  portraitImage: "/images/man-portrait.png?v=2",
  bengaliTitle: "আমার গল্প",
  archiveWaterVideo: "/videos/dark-teal-water.mp4",
};

export const COMIC_SCENES: ComicSceneItem[] = [
  {
    id: "scene-1",
    index: "01",
    year: "2020",
    badge: "01 · 2020",
    headlineBn: "প্রথম WiFi &",
    headlineEn: "Vice City",
    story:
      "11 বছর বয়সে জ্বরের রাতে বাবার ল্যাপটপে প্রথম গেম, Edge ব্রাউজারে ইউটিউব আর রাফি ভাইয়ের সাথে ফ্রি ফায়ার থেকে শুরু।",
    image: "/comic/scene-1.jpg",
    accentHex: "#f2b866",
  },
  {
    id: "scene-2",
    index: "02",
    year: "2022",
    badge: "02 · 2022",
    headlineBn: "তিনটি অজানা",
    headlineEn: "Strikes",
    story:
      "আম্মুর জিমেইলে না বুঝেই মিঠাই আপলোড—৩টি কপিরাইট স্ট্রাইকে চ্যানেল রিমুভ, ২ বছরের বিরতি।",
    image: "/comic/scene-2.jpg",
    accentHex: "#ff5a47",
  },
  {
    id: "scene-3",
    index: "03",
    year: "2024",
    badge: "03 · 2024",
    headlineBn: "AI-এর",
    headlineEn: "Awakening",
    story:
      "জাবিদ ভাইয়ের পরামর্শে ChatGPT, প্রথম পেইড Fliki AI দিয়ে Untold Expedition-এ ২০০ সাব ও ৩০K ভিউ।",
    image: "/comic/scene-3.jpg",
    accentHex: "#5ce1e6",
  },
  {
    id: "scene-4",
    index: "04",
    year: "2025",
    badge: "04 · 2025",
    headlineBn: "একাই লড়াই:",
    headlineEn: "Dark Reels",
    story:
      "SSC ও বন্ধুদের সাথে মিসম্যাচ পেরিয়ে একাই মুভি এক্সপ্লেনেশন শুরু—প্রথম চ্যানেল মনিটাইজড।",
    image: "/comic/scene-4.jpg",
    accentHex: "#f5c451",
  },
  {
    id: "scene-5",
    index: "05",
    year: "Sep 2026",
    badge: "05 · Sep 2026",
    headlineBn: "Mac Mini M4 &",
    headlineEn: "Ai Spoiler",
    story:
      "ঢাকা থেকে Mac Mini M4 এনে ১ মাস লক-ইন—মাত্র ১৫ ভিডিওতে ৫K সাবস্ক্রাইবার ও ৫টি AI ব্র্যান্ড ডিল।",
    image: "/comic/scene-5.jpg",
    accentHex: "#ff9e44",
  },
  {
    id: "scene-6",
    index: "06",
    year: "9:00 PM",
    badge: "06 · 9:00 PM",
    headlineBn: "রাত ৯টার ক্র্যাশ:",
    headlineEn: "Not Broken",
    story:
      "লাইভ স্টুডিও রিফ্রেশে চ্যানেল রিমুভড (২০২২-এর সেই জিমেইল কানেকশন)। কষ্ট আছে, কিন্তু স্কিল আমার সাথেই—ইশফাকের সাথে নতুন শুরু।",
    image: "/comic/scene-6.jpg",
    liveVideo: "/comic/scene-6-live.mp4",
    accentHex: "#ff4757",
  },
];

/**
 * Editable Living Archive timeline — add new chapters & milestones here anytime.
 */
export const LIVING_ARCHIVE_CONTENT = {
  eyebrow: "LIVING ARCHIVE",
  headlineBn: "গল্প এখনো চলছে",
  headlineEn: "Still Flowing",
  subtitle:
    "চ্যানেল মুছে যেতে পারে, কিন্তু প্রতিটা রাত জাগা এডিট, গল্প বলার চোখ আর নিজের ওপর বিশ্বাস কখনো মুছে যায় না।",
  milestones: [
    {
      id: "new-chapter",
      date: "NOW · 2026",
      tag: "REBUILD",
      titleBn: "ইশফাকের সাথে নতুন অধ্যায়",
      titleEn: "Clean Slate",
      note: "নতুন ফাউন্ডেশন, ক্লিন ইনফ্রাস্ট্রাকচার, আর আগের চেয়েও শার্প AI স্টোরিটেলিং ওয়ার্কফ্লো।",
      status: "active",
    },
    {
      id: "next-milestone",
      date: "NEXT · 2027",
      tag: "FUTURE MILESTONE",
      titleBn: "পরবর্তী মাইলস্টোন",
      titleEn: "To Be Written",
      note: "Edit src/config/storyTimeline.ts to log new channels, brand launches, and future milestones.",
      status: "upcoming",
    },
  ] as ArchiveMilestoneItem[],
};
