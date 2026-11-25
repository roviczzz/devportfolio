"use client";

import { useState } from "react";
import MorphingPageDots from "@/components/ui/morphing-page-dots";

const DEMO_CARDS = [
  {
    title: "Mountain Escape",
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
    desc: "Breathtaking peaks and alpine lakes under the morning mist.",
  },
  {
    title: "Forest Trails",
    image: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=600&q=80",
    desc: "Quiet evergreen paths illuminated by early morning light.",
  },
  {
    title: "Coastal Sunset",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80",
    desc: "Golden hour horizons rolling along warm sandy shores.",
  },
  {
    title: "Urban Architecture",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80",
    desc: "Sleek glass towers reaching into the evening skyline.",
  },
  {
    title: "Desert Solitude",
    image: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=600&q=80",
    desc: "Wind-sculpted sand dunes glowing in the desert sun.",
  },
];

export default function DemoPagination() {
  const [page, setPage] = useState(0);
  const activeCard = DEMO_CARDS[page];

  return (
    <div className="flex flex-col items-center gap-4 mt-20">
      <div
        style={{
          width: 320,
          borderRadius: 16,
          overflow: "hidden",
          background: "var(--surface-widget, #1f1f28)",
          boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
        }}
      >
        <img
          src={activeCard.image}
          alt={activeCard.title}
          style={{ width: "100%", height: 180, objectFit: "cover" }}
        />
        <div style={{ padding: 16 }}>
          <h4 style={{ margin: "0 0 6px 0", fontSize: 16 }}>{activeCard.title}</h4>
          <p style={{ margin: 0, fontSize: 13, opacity: 0.8 }}>{activeCard.desc}</p>
        </div>
      </div>
      <MorphingPageDots total={DEMO_CARDS.length} activeIndex={page} onChange={setPage} />
    </div>
  );
}
