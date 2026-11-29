export interface StruggleCardItem {
  id: string;
  index: string;
  tag: string;
  title: string;
  body: string;
  mediaUrl?: string | null;
  mediaCaption: string;
}

export interface AchievementCardItem {
  id: string;
  span: "wide" | "tall" | "standard";
  label: string;
  /** Numeric target for GSAP count-up (omit for non-numeric badges like Multi-Channel) */
  countTo?: number;
  countPrefix?: string;
  countSuffix?: string;
  staticMetric?: string;
  padZero?: number;
  title: string;
  description: string;
  mediaUrl?: string | null;
}

export const STORY_CONTENT = {
  media: {
    portraitImage: "/images/man-portrait.png?v=2",
    waterVideo: "/videos/dark-teal-water.mp4",
    heroBengaliText: "আমার গল্প",
  },
  chapter1: {
    number: "01",
    eyebrow: "01 / ORIGIN",
    headlineBn: "শূন্য থেকে",
    headlineEn: "START",
    copy: "কোনো বড় সেটআপ ছিল না—ছিল শুধু একটা আইডিয়া, রাত জাগা এডিটিং, আর Content Creation-এ নিজের জায়গা বানানোর জেদ।",
    card: {
      badge: "CHAPTER 01 — FIRST FRAME",
      title: "একটা ফোন, নিস্তব্ধ রাত, আর প্রথম আপলোড।",
      description:
        "No studio lights, no script team—just raw curiosity, endless cuts on a slow timeline, and the belief that one honest story can travel far.",
      mediaUrl: null as string | null,
      mediaPlaceholderLabel: "ORIGIN VISUAL SLOT",
    },
  },
  chapter2: {
    number: "02",
    eyebrow: "02 / STRUGGLES",
    headlineBn: "সব বাধা ও",
    headlineEn: "STRUGGLES",
    intro:
      "প্রতিটা বড় গল্পের পেছনে থাকে এমন কিছু অধ্যায়, যেগুলো ক্যামেরার ফ্রেমে কখনো আসে না।",
    cards: [
      {
        id: "zero-views",
        index: "02.1",
        tag: "ALGORITHM CRASHES",
        title: "Zero Views & Silent Uploads",
        body: "ঘণ্টার পর ঘণ্টা এডিট করে আপলোড দেওয়ার পর যখন ভিউ আটকে থাকে দু-একটা সংখ্যায়—তখন সবচেয়ে বড় লড়াইটা হয় নিজের মনের সাথে।",
        mediaUrl: null,
        mediaCaption: "FLATLINE ANALYTICS — VISUAL SLOT",
      },
      {
        id: "copyright-setbacks",
        index: "02.2",
        tag: "SETBACKS & STRIKES",
        title: "Copyright & Sudden Setbacks",
        body: "একটা ভুল ক্লিপ, একটা কপিরাইট ক্লেইম, কিংবা হঠাৎ রিচ ড্রপ—মনে হতো মাসের পর মাসের পরিশ্রম এক নিমেষেই থেমে গেল।",
        mediaUrl: null,
        mediaCaption: "REDLINE SETBACK — VISUAL SLOT",
      },
      {
        id: "burnout-comeback",
        index: "02.3",
        tag: "RESILIENCE",
        title: "Late-Night Burnout & Comeback",
        body: "ক্লান্তি আর অনিশ্চয়তার মাঝেও হাল ছাড়িনি। প্রতিটা ব্যর্থতা শিখিয়েছে আরও ভালো গল্প বলার ভাষা—আর সেখান থেকেই শুরু হয়েছে নতুন করে ঘুরে দাঁড়ানো।",
        mediaUrl: null,
        mediaCaption: "3:00 AM TIMELINE — VISUAL SLOT",
      },
    ] as StruggleCardItem[],
  },
  chapter3: {
    number: "03",
    eyebrow: "03 / ACHIEVEMENTS",
    headlineBn: "আজকের",
    headlineEn: "ACHIEVEMENTS",
    intro:
      "নীরব পরিশ্রম যখন সময়ের স্রোতে মিশে যায়, তখন সংখ্যাগুলো হয়ে ওঠে বিশ্বাসের প্রমাণ।",
    bento: [
      {
        id: "community",
        span: "wide",
        label: "COMMUNITY REACH",
        countTo: 100,
        countSuffix: "K+",
        title: "Growing Audience Across Platforms",
        description:
          "শূন্য থেকে শুরু করে আজ লাখো মানুষের ভালোবাসা, কমেন্ট আর প্রতিদিনের অনুপ্রেরণা।",
        mediaUrl: null,
      },
      {
        id: "milestone-one",
        span: "standard",
        label: "SIGNATURE CHAPTER",
        countTo: 1,
        padZero: 2,
        title: "One Unmistakable Voice",
        description:
          "নিজের স্টাইল, নিজের ভিজ্যুয়াল সিগনেচার—কোনো কপি নয়, একদম নিজের গল্প।",
        mediaUrl: null,
      },
      {
        id: "multi-channel",
        span: "tall",
        label: "ECOSYSTEM",
        staticMetric: "Multi-Channel",
        title: "Cross-Platform Storytelling",
        description:
          "Short-form hooks থেকে deep long-form narratives—প্রতিটা ফরম্যাটে সমান ধারাবাহিকতা আর সিনেম্যাটিক কোয়ালিটি।",
        mediaUrl: null,
      },
      {
        id: "consistency",
        span: "standard",
        label: "PRODUCTION CRAFT",
        countTo: 365,
        countSuffix: "+",
        title: "Nights of Craft & Editing",
        description:
          "প্রতিটা ফ্রেম, সাউন্ড ডিজাইন আর কালার গ্রেডিংয়ে নিখুঁত হওয়ার অবিরাম চেষ্টা।",
        mediaUrl: null,
      },
    ] as AchievementCardItem[],
  },
  outro: {
    eyebrow: "04 / STILL FLOWING",
    headlineBn: "গল্প এখনো",
    headlineEn: "FLOWING",
    closingLine: "এটা শেষ নয়—এটা মাত্র শুরু। Let's build what's next.",
  },
};
