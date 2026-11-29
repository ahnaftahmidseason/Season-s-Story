export interface FutureChapterEntry {
  id: string;
  chapterNumber: string;
  status: "in-progress" | "upcoming" | "released";
  label: string;
}

/**
 * Living Future Archive — add Chapter 14, 15, etc. here anytime
 * without touching any UI component code.
 */
export const FUTURE_CHAPTERS: FutureChapterEntry[] = [
  {
    id: "chapter-13",
    chapterNumber: "CHAPTER 13",
    status: "in-progress",
    label: "CHAPTER 13 · IN PROGRESS (NEW ERA WITH ISHFAK)",
  },
];
