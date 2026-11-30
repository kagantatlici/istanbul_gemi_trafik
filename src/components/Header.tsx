import React, { useState, useEffect } from "react";
import { Anchor, Clock } from "lucide-react";

interface HeaderProps {
  title?: string;
  onHomeClick?: () => void;
  showHomeButton?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  title = "İstanbul Boğazı Trafik Bilgilendirme Ekranı",
  onHomeClick,
  showHomeButton = false,
}) => {
  const [timeStr, setTimeStr] = useState<string>("");
  const [dateStr, setDateStr] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString("tr-TR", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
      setDateStr(
        now.toLocaleDateString("tr-TR", {
          day: "numeric",
          month: "long",
          year: "numeric",
          weekday: "short",
        })
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="bg-[#1f2937] text-white shadow-md">
      <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-center sm:text-left">
          {showHomeButton && onHomeClick ? (
            <button
              type="button"
              onClick={onHomeClick}
              aria-label="Ana Menüye Dön"
              className="min-w-10 min-h-10 rounded-lg bg-slate-700 hover:bg-slate-600 flex items-center justify-center text-sky-400 transition-colors cursor-pointer shrink-0"
              title="Ana Menüye Dön"
            >
              <Anchor className="w-5 h-5" aria-hidden="true" />
            </button>
          ) : (
            <div className="min-w-10 min-h-10 rounded-lg bg-slate-800 flex items-center justify-center text-sky-400 shrink-0">
              <Anchor className="w-5 h-5" aria-hidden="true" />
            </div>
          )}
          <div>
            <h1 className="text-base sm:text-lg font-semibold tracking-tight text-white">
              {title}
            </h1>
          </div>
        </div>

        {/* Live Clock */}
        <div className="flex items-center gap-2 bg-slate-800/90 border border-slate-700 px-3.5 py-1.5 rounded-lg text-xs">
          <Clock className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
          <div className="text-right">
            <div className="font-mono font-bold text-slate-200 text-sm">
              {timeStr || "--:--:--"}
            </div>
            <div className="text-xs text-slate-400">{dateStr}</div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
