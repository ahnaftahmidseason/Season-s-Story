export interface Chapter01Panel {
  id: string;
  num: string;
  counter: string;
  title: string;
  caption: string;
  src: string;
  aspect: number; // width / height
}

export const CHAPTER_01_PANELS: Chapter01Panel[] = [
  {
    id: "ch01-1",
    num: "01",
    counter: "01 / 03",
    title: "Before Everything",
    caption: "২০২০ · বয়স ১১, ইন্টারনেটের আগের শান্ত পৃথিবী।",
    src: "/story/ch01-1.jpg",
    aspect: 16 / 9,
  },
  {
    id: "ch01-2",
    num: "02",
    counter: "02 / 03",
    title: "Fever & The CD",
    caption: "জ্বরের রাতে বাবার আনা Vice City-র প্রথম CD।",
    src: "/story/ch01-2.jpg",
    aspect: 4 / 3,
  },
  {
    id: "ch01-3",
    num: "03",
    counter: "03 / 03",
    title: "First World Unlocked",
    caption: "বাবার ল্যাপটপে প্রথম গেম—সেখান থেকেই শুরু।",
    src: "/story/ch01-3.jpg",
    aspect: 9 / 16,
  },
];
