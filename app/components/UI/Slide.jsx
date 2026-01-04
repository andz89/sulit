"use client";
import { useEffect, useState, useRef } from "react";
import { useSlidesStore } from "../../store/useStore";

import { Textbox } from "./Textbox";
import { DeleteSlideBtn, DeleteTextboxBtn, DuplicateSlideBtn } from "./Tools";

const SLIDE_WIDTH = 1100;
const SLIDE_HEIGHT = 540;
export default function Slide({
  slide,
  handleBoxChange,
  setActiveSlide,
  activateSlide,
  zoom,
  thumbnail,
  className,
  handleDeleteTextbox,
  optionIndex,
}) {
  const deleteSlide = useSlidesStore((s) => s.deleteSlide);
  const duplicateSlide = useSlidesStore((s) => s.duplicateSlide);

  const [fitScale, setFitScale] = useState(1);
  const scale = thumbnail ? 1 / 6 : fitScale * zoom;
  const setActiveObject = useSlidesStore((s) => s.setActiveObject);
  const visualWidth = SLIDE_WIDTH * scale;
  const visualHeight = SLIDE_HEIGHT * scale;

  const slideRef = useRef(null);

  //resize handler, recalculate scale for different screen size
  useEffect(() => {
    if (thumbnail) return;

    const resize = () => {
      const vw = window.innerWidth - 260;
      const vh = window.innerHeight - 260;

      const scaleX = vw / SLIDE_WIDTH;
      const scaleY = vh / SLIDE_HEIGHT;

      const newScale = Math.min(scaleX, scaleY) * 1;

      setFitScale(newScale);
      // setScale(newScale);
    };

    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [zoom]);
  useEffect(() => {
    if (!activateSlide || !slideRef.current || thumbnail) return;

    slideRef.current.scrollIntoView({
      behavior: "smooth",
      block: "center",
      inline: "center",
    });
  }, [activateSlide]);
  //this will detect if the slide is in viewport and set it as active slide
  // useEffect(() => {
  //   if (!slideRef.current) return;

  //   const observer = new IntersectionObserver(
  //     ([entry]) => {
  //       if (entry.isIntersecting) {
  //         setActiveSlide(slide.slide_id);
  //       }
  //     },
  //     {
  //       threshold: 0.6, // 👈 "almost fully visible"
  //     }
  //   );

  //   observer.observe(slideRef.current);

  //   return () => observer.disconnect();
  // }, [slide.slide_id]);
  return (
    <>
      <div
        style={{
          margin: 40 * scale + "px",

          padding: "10px",
        }}
      >
        <div
          ref={slideRef}
          onMouseDown={(e) => {
            if (e.target === slideRef.current) {
              setActiveSlide(slide.slide_id);
              setActiveObject(null);
              useSlidesStore.getState().clearSelectedObjects();
            }
          }}
          style={{
            margin: "auto",
            width: visualWidth,
            height: visualHeight,
            background: "#fff",
            position: "relative",
            border: activateSlide
              ? "1px solid #604cc3"
              : "1px solid transparent",
          }}
          className="shadow-sm "
        >
          {!thumbnail && activateSlide && (
            <>
              <DuplicateSlideBtn
                scale={scale}
                slide_id={slide.slide_id}
                duplicateSlide={duplicateSlide}
              />
              <DeleteSlideBtn
                deleteSlide={deleteSlide}
                scale={scale}
                slide_id={slide.slide_id}
              />
            </>
          )}
          {slide?.objects.map((box, index) => (
            <Textbox
              index={index}
              type={box.type}
              key={box.id}
              box={box}
              slide_id={slide.slide_id}
              scale={scale}
              handleBoxChange={handleBoxChange}
              thumbnail={thumbnail}
              setActiveSlide={setActiveSlide}
              handleDeleteTextbox={handleDeleteTextbox}
            />
          ))}
        </div>
      </div>
    </>
  );
}
