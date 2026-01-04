"use client";
import { useEffect, useState } from "react";

const SLIDE_WIDTH = 1100;
const SLIDE_HEIGHT = 540;

export default function FullscreenSlide({
  slide,
  index,
  total,
  onNext,
  onPrev,
  setPresenting,
}) {
  const [scale, setScale] = useState(1);

  // keyboard navigation
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "ArrowRight" || e.key === " ") onNext?.();
      if (e.key === "ArrowLeft") onPrev?.();
      if (e.key === "Escape") {
        // optional: exit fullscreen
        setPresenting(false);
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onNext, onPrev]);

  // resize scaling
  useEffect(() => {
    const resize = () => {
      const scaleX = window.innerWidth / SLIDE_WIDTH;
      const scaleY = window.innerHeight / SLIDE_HEIGHT;
      setScale(Math.min(scaleX, scaleY));
    };

    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  if (!slide) return null;

  return (
    <div className="fixed inset-0 bg-black flex items-center justify-center z-[99999]">
      {/* slide */}
      <div
        style={{
          userSelect: "none",
          width: SLIDE_WIDTH * scale,
          height: SLIDE_HEIGHT * scale,
          // transform: `scale(${scale})`,
          // transformOrigin: "center",
          background: "#fff",
          position: "relative",
        }}
      >
        {slide.objects.map((obj) => (
          <div
            key={obj.id}
            style={{
              position: "absolute",
              padding: 20 * scale + "px",
              left: obj.x * scale,
              top: obj.y * scale,
              width: obj.width * scale,
              height: obj.height * scale,
              fontSize: obj.font * scale,
            }}
            dangerouslySetInnerHTML={{ __html: obj.text }}
          />
        ))}
      </div>

      {/* prev */}
      <button
        onClick={onPrev}
        disabled={index === 0}
        className="fixed left-6 top-1/2 -translate-y-1/2
                   text-white text-4xl z-[1001]
                   disabled:opacity-30 hover:opacity-80"
      >
        ‹
      </button>

      {/* next */}
      <button
        onClick={onNext}
        disabled={index === total - 1}
        className="fixed right-6 top-1/2 -translate-y-1/2
                   text-white text-4xl z-[1001]
                   disabled:opacity-30 hover:opacity-80"
      >
        ›
      </button>

      {/* index */}
      <div className="fixed bottom-6 right-8 text-white text-sm z-[1001]">
        {index + 1} / {total}
      </div>
    </div>
  );
}
