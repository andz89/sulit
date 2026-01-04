"use client";
import { useEffect, useState, useRef } from "react";
import Slide from "./Slide.jsx";
import FullscreenSlide from "./FullscreenSlide.jsx";

import { saveBoxes, loadAllSlides } from "../lib/db.js";
import { applyFormat, DeleteSlideBtn, DeleteTextboxBtn } from "./Tools.jsx";
import {
  useSlidesStore,
  useActiveFontSize,
  createEmptySlide,
  createTextbox,
  createTextboxOption,
} from "../../store/useStore.js";
import { FiAlignLeft, FiAlignCenter, FiAlignRight } from "react-icons/fi";

import { BsAlignTop, BsAlignMiddle, BsAlignBottom } from "react-icons/bs";

import {
  saveSlides,
  getSlidesByPresentationId,
  deleteSlidesFromDB,
} from "../../slides/[presentationId]/actions.js";
const MIN_ZOOM = 0.25;
const MAX_ZOOM = 4;
const ZOOM_STEP = 0.05;

const LOGICAL_SLIDE_WIDTH = 960;
const LOGICAL_SLIDE_HEIGHT = 540;
const Slider = ({ urlID }) => {
  const [presenting, setPresenting] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const clearSelectedObjects = useSlidesStore((s) => s.clearSelectedObjects);
  const alignSelectedObjects = useSlidesStore((s) => s.alignSelectedObjects);
  const selectedObjectIds = useSlidesStore((s) => s.selectedObjectIds);
  const canAlign = selectedObjectIds.size >= 2;
  const moveSelectedObjects = useSlidesStore((s) => s.moveSelectedObjects);
  const reorderSlides = useSlidesStore((s) => s.reorderSlides);
  const dragIndex = useRef(null);
  const [hoverIndex, setHoverIndex] = useState(null);
  const [zoom, setZoom] = useState(1);
  const slidesData = useSlidesStore((s) => s.slidesData);
  const presentationId = useSlidesStore((s) => s.presentationId);

  const setPresentationId = useSlidesStore((s) => s.setPresentationId);
  const setSlidesData = useSlidesStore((s) => s.setSlidesData);

  const addSlide = useSlidesStore((s) => s.addSlide);
  const addTextboxToSlide = useSlidesStore((s) => s.addTextboxToSlide);
  const setActiveSlide = useSlidesStore((s) => s.setActiveSlide);
  const activeSlideId = useSlidesStore((s) => s.activeSlideId);
  const updateBox = useSlidesStore((s) => s.updateBox);
  const [isLoading, setIsLoading] = useState(false);
  const [activeSlideDetails, setActiveSlideDetails] = useState({});
  const setActiveObject = useSlidesStore((s) => s.setActiveObject);
  const activeObjectId = useSlidesStore((s) => s.activeObjectId);
  const setFontSize = useSlidesStore((s) => s.setFontSize);
  const removeTextbox = useSlidesStore((s) => s.removeTextbox);
  const fontSize = useActiveFontSize();
  useEffect(() => {
    const handleKeyDown = (e) => {
      // ignore typing inside editable text
      const isEditingText = document.activeElement?.isContentEditable;

      if (isEditingText) return;

      if (!activeSlideId) return;
      if (selectedObjectIds.size === 0 && !activeObjectId) return;

      const step = e.shiftKey ? 10 : 1;

      let dx = 0;
      let dy = 0;

      switch (e.key) {
        case "ArrowLeft":
          dx = -step;
          break;
        case "ArrowRight":
          dx = step;
          break;
        case "ArrowUp":
          dy = -step;
          break;
        case "ArrowDown":
          dy = step;
          break;
        default:
          return;
      }

      e.preventDefault();
      moveSelectedObjects(activeSlideId, dx, dy);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeSlideId, selectedObjectIds, activeObjectId, moveSelectedObjects]);
  const handleDeleteTextbox = () => {
    if (!activeSlideId || !activeObjectId) return;

    removeTextbox(activeSlideId, activeObjectId);
  };
  //handle add textbox to slide
  const handleAddTextbox = () => {
    if (!activeSlideId) return;
    const textbox = createTextbox(LOGICAL_SLIDE_WIDTH, LOGICAL_SLIDE_HEIGHT);

    addTextboxToSlide(activeSlideId, textbox);
    console.log(activeSlideId + "Created textbox:" + textbox);
    // 👇 immediately activate it
    setActiveObject(textbox.id);
  };
  const handleAddTextboxOption = () => {
    if (!activeSlideId) return;
    let textbox = createTextboxOption(
      LOGICAL_SLIDE_WIDTH,
      LOGICAL_SLIDE_HEIGHT
    );

    addTextboxToSlide(activeSlideId, textbox);

    // 👇 immediately activate it
    setActiveObject(textbox.id);
  };

  // handle add new slide
  const handleAddSlide = () => {
    const newSlide = createEmptySlide();
    addSlide(newSlide);
    setActiveSlide(newSlide.slide_id); // 👈 critical
  };

  //handle object or box change
  const handleBoxChange = (updatedBox) => {
    updateBox(updatedBox, activeSlideId);
  };

  // const handleSaveData = async () => {
  //   if (dirtySlideIds.size === 0) {
  //     return;
  //   }

  //   const dirtySlides = slidesData.filter((slide) =>
  //     dirtySlideIds.has(slide.slide_id)
  //   );
  //   console.log(dirtySlides);
  //   // ✅ send structured data, not a string
  //   await saveSlides(urlID, dirtySlides);

  //   clearDirtySlides();
  // };
  const handleSaveData = async () => {
    const { dirtySlideIds, deletedSlideIds, clearDirtySlides } =
      useSlidesStore.getState();

    // 1️⃣ save updated slides
    const dirtySlides = slidesData.filter((slide) =>
      dirtySlideIds.has(slide.slide_id)
    );

    if (dirtySlides.length > 0) {
      await saveSlides(urlID, dirtySlides);
    }

    // 2️⃣ delete removed slides (THIS WAS MISSING)
    if (deletedSlideIds.size > 0) {
      await deleteSlidesFromDB(urlID, Array.from(deletedSlideIds));
    }

    // 3️⃣ clear tracking
    clearDirtySlides();
  };
  const reshuffleOptions = () => {
    const slide = slidesData.find((s) => s.slide_id === activeSlideId);
    if (!slide) return;
    // 1️⃣ Capture CURRENT positions (source of truth)
    const positionPool = slide.objects
      .filter((o) => o.type === "option")
      .map((o) => ({
        x: o.x,
        y: o.y,
        width: o.width,
        height: o.height,
      }));

    // 2️⃣ Capture option boxes separately
    const options = slide.objects.filter((o) => o.type === "option");

    // 3️⃣ Shuffle the option boxes (Fisher–Yates, old & reliable)
    const shuffled = [...options];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    // 4️⃣ Reassign ORIGINAL positions to shuffled boxes
    shuffled.forEach((box, index) => {
      const pos = positionPool[index];
      if (!pos) return;

      updateBox(
        {
          ...box,
          x: pos.x,
          y: pos.y,
          width: pos.width,
          height: pos.height,
        },
        activeSlideId
      );
    });
  };

  useEffect(() => {
    if (!urlID) return;

    let mounted = true;

    const loadSlides = async () => {
      setIsLoading(true);

      try {
        const slides = await getSlidesByPresentationId(urlID);

        if (!mounted) return;
        if (!Array.isArray(slides) || slides.length === 0) {
          setSlidesData([createEmptySlide()]);
          return;
        }
        setSlidesData(slides); // ✅ no parsing, no reshaping
      } catch (err) {
        console.error("Failed to load slides:", err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    loadSlides();

    return () => {
      mounted = false;
    };
  }, [urlID, setSlidesData]);

  return (
    <div className="bg-gray-100 h-screen ">
      {/* tools */}
      <div
        className="fixed top-0 left-0 z-50 w-full bg-white border-b border-gray-200 px-3 py-2 flex justify-start
                   shadow-sm no-select  "
      >
        {/* <button
          onClick={() => reshuffleOptions()}
          className="px-3 py-1 border rounded"
        >
          Reorder Options
        </button> */}
        <button
          onClick={() => {
            setActiveObject();
            setPresenting((prev) => !prev);
          }}
        >
          FullscreenSlide
        </button>

        {/* Center */}
        <div className="flex justify-center gap-2">
          <button
            disabled={!canAlign}
            onClick={() => alignSelectedObjects(activeSlideId, "left")}
          >
            <FiAlignLeft />
          </button>

          <button
            disabled={!canAlign}
            onClick={() => alignSelectedObjects(activeSlideId, "centerX")}
          >
            <FiAlignCenter />
          </button>

          <button
            disabled={!canAlign}
            onClick={() => alignSelectedObjects(activeSlideId, "right")}
          >
            <FiAlignRight />
          </button>

          <button
            disabled={!canAlign}
            onClick={() => alignSelectedObjects(activeSlideId, "top")}
          >
            <BsAlignTop />
          </button>

          <button
            disabled={!canAlign}
            onClick={() => alignSelectedObjects(activeSlideId, "centerY")}
          >
            <BsAlignMiddle />
          </button>

          <button
            disabled={!canAlign}
            onClick={() => alignSelectedObjects(activeSlideId, "bottom")}
          >
            <BsAlignBottom />
          </button>

          <div className=" ">
            <button
              className="bg-gray-200 p-1 rounded shadow-sm text-center text-sm font-medium"
              onClick={() => handleAddTextboxOption(activeSlideDetails.id)}
            >
              Option TextBox
            </button>
          </div>
          <div className=" ">
            <button
              className="bg-gray-200 p-1 rounded shadow-sm text-center text-sm font-medium"
              onClick={() => handleAddTextbox(activeSlideDetails.id)}
            >
              Question Textbox
            </button>
          </div>

          <div className="flex justify-center gap-1">
            <input
              type="number"
              min={8}
              max={200}
              step={1}
              disabled={!activeObjectId}
              value={fontSize}
              onChange={(e) => {
                const value = Number(e.target.value);
                if (!Number.isNaN(value)) {
                  setFontSize(value);
                }
              }}
              className="w-16 px-1 py-0.5 border rounded text-sm"
            />
            <div className="flex items-center gap-2">
              {/* Minus */}
              <button
                onClick={() =>
                  setZoom((z) =>
                    Math.max(MIN_ZOOM, +(z - ZOOM_STEP).toFixed(2))
                  )
                }
                className="px-2 py-0.5 border rounded text-sm hover:bg-gray-100"
              >
                −
              </button>

              {/* Slider */}
              <input
                type="range"
                min={MIN_ZOOM}
                max={MAX_ZOOM}
                step={ZOOM_STEP}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-32"
              />

              {/* Plus */}
              <button
                onClick={() =>
                  setZoom((z) =>
                    Math.min(MAX_ZOOM, +(z + ZOOM_STEP).toFixed(2))
                  )
                }
                className="px-2 py-0.5 border rounded text-sm hover:bg-gray-100"
              >
                +
              </button>

              {/* Percentage */}
              <span className="text-sm w-12 text-right">
                {Math.round(zoom * 100)}%
              </span>
            </div>

            <button
              onClick={() => applyFormat("b")}
              className="px-2 py-1 rounded text-sm font-medium text-gray-700
                       hover:bg-gray-100 active:bg-gray-200 border"
            >
              B
            </button>
            <button
              onClick={() => applyFormat("i")}
              className="px-2 py-1 rounded text-sm italic font-medium text-gray-700
                       hover:bg-gray-100 active:bg-gray-200 border"
            >
              I
            </button>
            <button
              onClick={() => applyFormat("u")}
              className="px-2 py-1 rounded text-sm italic font-medium text-gray-700
                       hover:bg-gray-100 active:bg-gray-200 border"
            >
              U
            </button>
          </div>
        </div>

        {/* Right */}
        <div className="flex justify-end gap-3">
          <button
            onClick={handleAddSlide}
            className="px-4 py-1.5 text-sm font-medium text-white rounded
             bg-green-600 hover:bg-green-700 active:bg-green-800
             shadow-sm ml-2"
          >
            Add Slide
          </button>
          <button
            onClick={handleSaveData}
            className="px-4 py-1.5 text-sm font-medium text-white rounded
                 bg-blue-600 hover:bg-blue-700 active:bg-blue-800
                 shadow-sm"
          >
            Save
          </button>
        </div>
      </div>
      <div className="flex h-screen w-full    ">
        <div className="  flex-shrink-0 overflow-y-auto mt-12 p-2 bg-gray-100 overflow-x-hidden">
          {/* thumbnail */}

          {slidesData?.map((slide, index) => (
            <div
              key={slide.slide_id}
              draggable
              onDragStart={() => {
                dragIndex.current = index;
              }}
              onDragOver={(e) => e.preventDefault()} // required
              onDragEnter={() => setHoverIndex(index)} // 👈 HERE
              // onDragLeave={() => setHoverIndex(null)} // 👈 HERE
              onDrop={() => {
                setHoverIndex(null);

                if (dragIndex.current === null) return;
                reorderSlides(dragIndex.current, index);
                dragIndex.current = null;

                setHoverIndex(null);
              }}
              className={`
      
      mb-2
      rounded
      ${
        hoverIndex === index
          ? "ring-2 ring-blue-400 cursor-grabbing"
          : "cursor-default"
      }
    `}
            >
              <small> {index + 1}</small>
              <Slide
                slide={slide}
                thumbnail
                activateSlide={activeSlideId === slide.slide_id}
                setActiveSlide={setActiveSlide}
              />
            </div>
          ))}
        </div>

        <div
          className={` overflow-y-auto   py-15   px-10  overflow-x-auto w-full bg-red-100 ${
            slidesData.length === 1 ? "flex flex-col justify-center" : ""
          } `}
        >
          {isLoading ? (
            <div
              className="fixed w-full z-150   p-20 top-1/2 left-1/2
                    transform -translate-x-1/2 -translate-y-1/2
                    flex flex-col items-center justify-center
                       rounded  "
            >
              <div className=" text-gray-800 text-2xl text-dark">Loading…</div>
            </div>
          ) : (
            <div>
              {presenting ? (
                <FullscreenSlide
                  slide={slidesData[currentIndex]}
                  index={currentIndex}
                  total={slidesData.length}
                  setPresenting={setPresenting}
                  onNext={() =>
                    setCurrentIndex((i) =>
                      Math.min(i + 1, slidesData.length - 1)
                    )
                  }
                  onPrev={() => setCurrentIndex((i) => Math.max(i - 1, 0))}
                />
              ) : (
                slidesData?.map((slide, index) => (
                  <Slide
                    zoom={zoom}
                    key={slide.slide_id}
                    slide={slide}
                    handleBoxChange={handleBoxChange}
                    setActiveSlide={setActiveSlide}
                    activateSlide={activeSlideId === slide.slide_id}
                    thumbnail={false}
                    handleDeleteTextbox={handleDeleteTextbox}
                  />
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Slider;
