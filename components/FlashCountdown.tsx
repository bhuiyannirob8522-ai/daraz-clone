"use client";

import { useEffect, useState } from "react";

// Flash-sale countdown to local midnight.
export function FlashCountdown() {
  const [remaining, setRemaining] = useState("--:--:--");

  useEffect(() => {
    function tick() {
      const now = new Date();
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      const diffSeconds = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
      const hours = String(Math.floor(diffSeconds / 3600)).padStart(2, "0");
      const minutes = String(Math.floor((diffSeconds % 3600) / 60)).padStart(2, "0");
      const seconds = String(diffSeconds % 60).padStart(2, "0");
      setRemaining(`${hours}:${minutes}:${seconds}`);
    }
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <span className="rounded bg-[#f85606] px-2 py-1 font-mono text-sm font-bold text-white">
      ⏰ {remaining}
    </span>
  );
}
