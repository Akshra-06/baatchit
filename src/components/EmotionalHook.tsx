"use client";

import React from "react";

export default function EmotionalHook() {
  const truths = [
    {
      statement: "Sometimes you want to debate whether reality is a simulation without causing a family uproar at dinner.",
      context: "Free from the unspoken hierarchies of relatives who expect obedience.",
    },
    {
      statement: "Sometimes you want to confess that you hate the career you spent six years of your youth preparing for.",
      context: "Without someone immediately bringing up your cousin who is thriving in Seattle.",
    },
    {
      statement: "Sometimes you want to speak your mother tongue with someone from another state, just to hear how the same word carries different grief.",
      context: "Linguistic kinship across borders that politics tries to harden.",
    },
    {
      statement: "And sometimes, you simply want to talk to someone who has no leverage over your future.",
      context: "No networking motives. No LinkedIn algorithms. No matrimonial filters. Just two humans crossing paths in digital space.",
    },
  ];

  return (
    <section className="py-28 bg-[#0D0C13] text-[#FAF8F5] border-b border-hairline-dark relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Subtle Section Tag */}
        <div className="text-center mb-8">
          <span className="text-xs font-mono uppercase tracking-widest text-[#FF6B2B] font-semibold">
            The Emotional Imperative • A Quiet Interlude
          </span>
        </div>

        {/* Master Statement */}
        <div className="text-center max-w-4xl mx-auto mb-20">
          <h2 className="font-display font-black text-4xl sm:text-6xl md:text-7xl uppercase tracking-tight leading-[0.98] text-[#FAF8F5]">
            NOT EVERY THOUGHT <br />
            <span className="font-serif italic font-normal text-[#FF6B2B] lowercase">
              belongs in a
            </span>{" "}
            FAMILY GROUP CHAT.
          </h2>

          <p className="mt-6 text-base sm:text-xl text-[#FAF8F5]/70 max-w-2xl mx-auto font-normal leading-relaxed">
            In our society, reputation is heavy. We carry the unfulfilled dreams of parents, the judgment of relatives, and the scrutiny of peers. But your mind is larger than your social resume.
          </p>
        </div>

        {/* Quiet Sequential Statements */}
        <div className="space-y-12 max-w-3xl mx-auto">
          {truths.map((item, idx) => (
            <div
              key={idx}
              className="pb-10 border-b border-hairline-dark last:border-b-0 space-y-3"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-[#FF6B2B] font-bold">
                  0{idx + 1} //
                </span>
                <span className="text-[11px] font-mono text-[#FAF8F5]/40 uppercase tracking-widest">
                  {item.context}
                </span>
              </div>

              <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#FAF8F5] leading-snug">
                &ldquo;{item.statement}&rdquo;
              </h3>
            </div>
          ))}
        </div>

        {/* Closing Restrained Highlight */}
        <div className="mt-16 text-center max-w-xl mx-auto pt-10 border-t border-hairline-dark">
          <p className="font-serif italic text-2xl sm:text-3xl text-[#FF6B2B] font-normal leading-relaxed">
            &ldquo;A stranger is someone who grants you the courtesy of a clean slate.&rdquo;
          </p>
          <span className="block mt-3 text-xs font-mono uppercase tracking-widest text-[#FAF8F5]/50">
            No history to defend • No persona to maintain
          </span>
        </div>
      </div>
    </section>
  );
}
