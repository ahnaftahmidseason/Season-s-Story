"use client";

import { CHAPTERS_DATA, type CursorZone } from "@/data/chaptersData";

interface ChapterNavRailProps {
  activeZone: CursorZone;
  visible: boolean;
  onJumpToChapter: (chapterId: string) => void;
}

/**
 * Minimal Floating Chapter Rail (Right Edge):
 * Ultra-thin vertical indicator showing 01–12 with active chapter title tooltip on hover;
 * clicking smoothly scrolls via Lenis to that chapter.
 */
export default function ChapterNavRail({
  activeZone,
  visible,
  onJumpToChapter,
}: ChapterNavRailProps) {
  return (
    <nav
      aria-label="Chapter Navigation 01 to 12"
      data-visible={visible ? "true" : "false"}
      className="fixed right-1.5 sm:right-3 md:right-5 top-1/2 -translate-y-1/2 z-30 flex flex-col items-end gap-2 transition-all duration-500 data-[visible=false]:opacity-0 data-[visible=false]:pointer-events-none data-[visible=true]:opacity-100 data-[visible=true]:pointer-events-auto"
    >
      <div className="flex flex-col items-end gap-1.5 py-2.5 px-1.5 rounded-full bg-black/30 backdrop-blur-md border border-white/10">
        {CHAPTERS_DATA.map((ch) => {
          const isActive = activeZone === ch.slug;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => onJumpToChapter(ch.id)}
              aria-label={`Chapter ${ch.num}: ${ch.titleEn}`}
              className="group relative flex items-center justify-end py-0.5 px-1"
            >
              {/* Hover Tooltip */}
              <span className="pointer-events-none absolute right-9 whitespace-nowrap rounded-full px-3 py-1 text-[11px] tracking-[0.12em] uppercase bg-[#0a0d0f]/90 text-[#f3f6ee] border border-white/15 backdrop-blur-md opacity-0 translate-x-2 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 shadow-lg">
                <span className="opacity-55 mr-1.5">{ch.num}</span>
                {ch.titleEn}
              </span>

              {/* Ultra-thin vertical dot/bar + number */}
              <span className="flex items-center gap-1.5">
                <span
                  className={`text-[9px] font-medium tracking-wider transition-all duration-300 hidden sm:inline ${
                    isActive
                      ? "opacity-95 text-[#f4f7f2]"
                      : "opacity-30 text-[#d7e5dc] group-hover:opacity-75"
                  }`}
                >
                  {ch.num}
                </span>
                <span
                  className="block rounded-full transition-all duration-300"
                  style={{
                    width: isActive ? "14px" : "5px",
                    height: "3px",
                    backgroundColor: isActive
                      ? ch.accentColor
                      : "rgba(255,255,255,0.26)",
                    boxShadow: isActive ? `0 0 10px ${ch.accentColor}` : "none",
                  }}
                />
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
