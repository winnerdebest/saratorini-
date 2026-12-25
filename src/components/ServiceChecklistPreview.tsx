"use client";

import React, { useState } from "react";
import { CheckSquare, Square } from "lucide-react";

interface RequirementItem {
  id: string;
  title: string;
  description: string;
  isRequired: boolean;
  acceptedFormats: string;
}

export function ServiceChecklistPreview({
  requirements,
}: {
  requirements: RequirementItem[];
}) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const toggle = (id: string) =>
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));

  const readyCount = requirements.filter((r) => checked[r.id]).length;

  return (
    <div className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
      <div className="px-6 py-4 bg-paper-deep border-b border-stone-line flex items-center justify-between gap-4">
        <h2 className="font-serif text-[21px] text-navy">
          Document Preparation Checklist
        </h2>
        <span className="font-mono text-[12px] text-ink-muted tabular-nums">
          {readyCount}/{requirements.length} ready
        </span>
      </div>

      <ul className="divide-y divide-stone-subtle">
        {requirements.map((req) => {
          const isDone = Boolean(checked[req.id]);
          return (
            <li key={req.id}>
              <button
                type="button"
                onClick={() => toggle(req.id)}
                className="w-full text-left px-6 py-4 flex items-start gap-3.5 hover:bg-paper/60 transition-colors cursor-pointer"
              >
                {isDone ? (
                  <CheckSquare className="w-5 h-5 text-verified shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-5 h-5 text-brass shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`text-[15px] font-medium ${
                        isDone ? "line-through text-ink-muted" : "text-navy"
                      }`}
                    >
                      {req.title}
                    </span>
                    <span
                      className={`text-[11px] font-mono px-2 py-0.5 rounded-[3px] border ${
                        req.isRequired
                          ? "border-burgundy/40 text-burgundy bg-burgundy-soft"
                          : "border-stone-line text-ink-muted bg-paper"
                      }`}
                    >
                      {req.isRequired ? "Required" : "Optional"}
                    </span>
                  </div>
                  <p className="text-[13.5px] text-ink-muted mt-1 leading-relaxed">
                    {req.description}
                  </p>
                  <p className="text-[12px] font-mono text-ink-muted/80 mt-1.5">
                    Accepted formats: {req.acceptedFormats}
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
