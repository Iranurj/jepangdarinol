"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

export interface FaqItem {
  tanya: string;
  jawab: string;
}

/** Akordeon FAQ buka-tutup (satu terbuka pada satu waktu). */
export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [terbuka, setTerbuka] = useState<number | null>(0);

  return (
    <div className="divide-y divide-navy-100 rounded-2xl border border-navy-100 bg-white shadow-sm">
      {items.map((item, i) => {
        const buka = terbuka === i;
        return (
          <div key={item.tanya}>
            <h3>
              <button
                type="button"
                onClick={() => setTerbuka(buka ? null : i)}
                aria-expanded={buka}
                aria-controls={`faq-panel-${i}`}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-bold text-navy-900"
              >
                {item.tanya}
                <Plus
                  aria-hidden
                  className={`h-5 w-5 shrink-0 text-navy-500 transition-transform duration-200 ${buka ? "rotate-45" : ""}`}
                />
              </button>
            </h3>
            <div id={`faq-panel-${i}`} hidden={!buka}>
              <p className="px-5 pb-5 text-navy-700">{item.jawab}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
