"use client";

import PinoSprite from "./PinoSprite";
import { useLingua } from "@/components/i18n/LanguageProvider";
import { traduci } from "@/lib/i18n/dictionary";

export default function TypingIndicator() {
  const { lingua } = useLingua();
  const sta = traduci("Pino sta cercando...", lingua) ?? "Pino sta cercando...";
  const ricerca = traduci("Ricerca in corso", lingua) ?? "Ricerca in corso";
  return (
    <div className="flex items-end gap-2 pl-1" role="status" aria-label={sta}>
      <PinoSprite mood="neutral" className="h-[106px] w-[72px] animate-pulse" />
      <div className="mb-2 rounded-2xl rounded-bl-sm bg-blue-50 px-3 py-2 shadow-sm ring-1 ring-blue-100">
        <div className="text-xs font-bold text-blue-900">{sta}</div>
        <div className="mt-1 flex items-center gap-1.5">
          <span className="sr-only">{ricerca}</span>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-blue-500"
              style={{
                animation: "typing-bounce 1.2s ease-in-out infinite",
                animationDelay: `${i * 0.2}s`,
              }}
              aria-hidden
            />
          ))}
        </div>
      </div>
      <style>{`
        @keyframes typing-bounce {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-5px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
