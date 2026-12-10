"use client";

import { useState, type ReactNode } from "react";

export interface LessonTab {
  id: string;
  label: string;
  content: ReactNode;
}

/** Tab pelajaran (Video/Materi/Latihan/Ringkasan) — hanya tab berisi konten nyata yang diteruskan dari server. */
export function LessonTabs({ tabs }: { tabs: LessonTab[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  if (tabs.length === 0) return null;

  return (
    <div>
      <div role="tablist" aria-label="Konten pelajaran" className="flex gap-1 overflow-x-auto border-b border-navy-100">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={active === tab.id}
            aria-controls={`panel-${tab.id}`}
            onClick={() => setActive(tab.id)}
            className={`min-h-[44px] shrink-0 border-b-[3px] px-4 py-2.5 font-bold transition-colors ${
              active === tab.id
                ? "border-brand-500 text-navy-900"
                : "border-transparent text-navy-500 hover:text-navy-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`panel-${tab.id}`}
          aria-labelledby={`tab-${tab.id}`}
          hidden={active !== tab.id}
          className="py-6"
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
