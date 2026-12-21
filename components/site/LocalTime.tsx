"use client";
import { useEffect, useState } from "react";
export default function LocalTime() {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = () => setT(new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date()) + " IST");
    f(); const id = setInterval(f, 30000); return () => clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{t}</span>;
}
