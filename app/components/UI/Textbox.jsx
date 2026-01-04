import { React, useState, useEffect, useRef, useMemo } from "react";
import { Rnd } from "react-rnd";
import {
  ResizeHandle,
  DeleteTextboxBtn,
  LockTextboxBtn,
  CheckBox,
  DuplicateTextboxBtn,
} from "./Tools";
import { useSlidesStore } from "../../store/useStore";

const EDGE_THRESHOLD = 10;
const SLIDE_WIDTH = 1100;
const SLIDE_HEIGHT = 540;
const Textbox = ({
  index,
  box,
  scale,
  setActiveSlide,
  slide_id,
  handleBoxChange,
  thumbnail,
  type,
  handleDeleteTextbox,
}) => {
  const isDraggingRef = useRef(false);

  const selectedObjectIds = useSlidesStore((s) => s.selectedObjectIds);
  const slidesData = useSlidesStore((s) => s.slidesData);

  const groupStartRef = useRef(null);

  const toggleSelectedObject = useSlidesStore((s) => s.toggleSelectedObject);
  const clearSelectedObjects = useSlidesStore((s) => s.clearSelectedObjects);

  const isMultiSelected = selectedObjectIds.has(box.id);

  const selectedOptionId = useSlidesStore(
    (s) => s.slidesData.find((sl) => sl.slide_id === slide_id)?.selectedOptionId
  );
  const setSelectedOption = useSlidesStore((s) => s.setSelectedOption);
  const duplicateTextbox = useSlidesStore((s) => s.duplicateTextbox);

  const activeObjectId = useSlidesStore((s) => s.activeObjectId);
  const setActiveObject = useSlidesStore((s) => s.setActiveObject);

  const active = activeObjectId === box.id;

  const [canDrag, setCanDrag] = useState(false);

  const textRef = useRef(null);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const nearLeft = x <= EDGE_THRESHOLD;
    const nearRight = rect.width - x <= EDGE_THRESHOLD;
    const nearTop = y <= EDGE_THRESHOLD;
    const nearBottom = rect.height - y <= EDGE_THRESHOLD;

    const isCorner =
      (nearLeft && nearTop) ||
      (nearRight && nearTop) ||
      (nearLeft && nearBottom) ||
      (nearRight && nearBottom);

    const isEdge =
      (nearLeft || nearRight || nearTop || nearBottom) && !isCorner;

    setCanDrag(isEdge);
  };
  const handlePastePlainText = (e) => {
    e.preventDefault();

    const text =
      e.clipboardData?.getData("text/plain") ||
      window.clipboardData?.getData("Text");

    // Insert plain text at cursor
    document.execCommand("insertText", false, text);
  };

  useEffect(() => {
    if (!textRef.current) return;

    const html = box.text || "&nbsp;";

    // Only hydrate when switching boxes
    if (textRef.current.innerHTML !== html) {
      textRef.current.innerHTML = html;
    }
  }, [box.text]); // 👈 IMPORTANT: NOT box.text

  const optionIndex = useMemo(() => {
    const optionOrder =
      slidesData
        .find((s) => s.slide_id === slide_id)
        ?.objects?.filter((o) => o.type === "option")
        ?.sort((a, b) => {
          if (a.y !== b.y) return a.y - b.y;
          return a.x - b.x;
        }) || [];

    return optionOrder.findIndex((o) => o.id === box.id);
  }, [slidesData, slide_id, box.id]);

  return (
    <Rnd
      bounds="parent"
      disableDragging={thumbnail ? thumbnail : box.locked || !canDrag}
      position={{ x: box.x * scale, y: box.y * scale }}
      size={{ width: box.width * scale, height: box.height * scale }}
      enableResizing={{
        top: true,
        right: true,
        bottom: true,
        left: true,
        topLeft: true,
        topRight: true,
        bottomLeft: true,
        bottomRight: true,
      }}
      resizeHandleStyles={{
        top: { pointerEvents: "none" },
        bottom: { pointerEvents: "none" },
        left: { pointerEvents: "none" },
        right: { pointerEvents: "none" },
        topLeft: { pointerEvents: "none" },
        topRight: { pointerEvents: "none" },
        bottomLeft: { pointerEvents: "none" },
        bottomRight: { pointerEvents: "none" },
      }}
      resizeHandleComponent={{
        topLeft: (
          <ResizeHandle
            thumbnail={thumbnail}
            active={active}
            locked={box.locked}
            direction="topLeft"
          />
        ),
        topRight: (
          <ResizeHandle
            thumbnail={thumbnail}
            active={active}
            locked={box.locked}
            direction="topRight"
          />
        ),
        bottomLeft: (
          <ResizeHandle
            thumbnail={thumbnail}
            active={active}
            locked={box.locked}
            direction="bottomLeft"
          />
        ),
        bottomRight: (
          <ResizeHandle
            thumbnail={thumbnail}
            active={active}
            locked={box.locked}
            direction="bottomRight"
          />
        ),

        top: (
          <ResizeHandle
            thumbnail={thumbnail}
            active={active}
            locked={box.locked}
            direction="top"
          />
        ),
        bottom: (
          <ResizeHandle
            thumbnail={thumbnail}
            active={active}
            locked={box.locked}
            direction="bottom"
          />
        ),
        left: (
          <ResizeHandle
            thumbnail={thumbnail}
            active={active}
            locked={box.locked}
            direction="left"
          />
        ),
        right: (
          <ResizeHandle
            thumbnail={thumbnail}
            active={active}
            locked={box.locked}
            direction="right"
          />
        ),
      }}
      style={{
        zIndex: active ? 49 : "",
        border:
          !thumbnail && isMultiSelected
            ? "2px dashed #0ea5e9" // multi-select border
            : !thumbnail && active
            ? "1px solid #604cc3" // single active
            : "1px solid transparent",
        background: isMultiSelected ? "rgba(14,165,233,0.05)" : "transparent",
      }}
      onMouseDown={(e) => {
        setActiveSlide(slide_id);

        // SHIFT = toggle multi-select
        if (e.shiftKey) {
          toggleSelectedObject(box.id);
          setActiveObject(box.id);
          return;
        }

        // If already part of multi-selection → DO NOT clear
        if (selectedObjectIds.has(box.id)) {
          setActiveObject(box.id);
          return;
        }

        // Otherwise: normal single select
        clearSelectedObjects();
        setActiveObject(box.id);
      }}
      onDragStart={() => {
        isDraggingRef.current = true;
        if (!selectedObjectIds.has(box.id)) return;

        // capture starting positions for group
        const slide = slidesData.find((s) => s.slide_id === slide_id);

        groupStartRef.current = slide.objects
          .filter((o) => selectedObjectIds.has(o.id))
          .map((o) => ({
            id: o.id,
            x: o.x,
            y: o.y,
          }));
      }}
      onDrag={(e, d) => {
        if (!selectedObjectIds.has(box.id) || selectedObjectIds.size <= 1)
          return;

        const slide = slidesData.find((s) => s.slide_id === slide_id);
        if (!slide) return;

        const selectedObjects = slide.objects.filter((o) =>
          selectedObjectIds.has(o.id)
        );

        let dx = d.x / scale - box.x;
        let dy = d.y / scale - box.y;

        const minX = Math.min(...selectedObjects.map((o) => o.x));
        const minY = Math.min(...selectedObjects.map((o) => o.y));
        const maxX = Math.max(...selectedObjects.map((o) => o.x + o.width));
        const maxY = Math.max(...selectedObjects.map((o) => o.y + o.height));

        if (minX + dx < 0) dx = -minX;
        if (maxX + dx > SLIDE_WIDTH) dx = SLIDE_WIDTH - maxX;
        if (minY + dy < 0) dy = -minY;
        if (maxY + dy > SLIDE_HEIGHT) dy = SLIDE_HEIGHT - maxY;

        selectedObjects.forEach((obj) => {
          handleBoxChange({
            ...obj,
            x: obj.x + dx,
            y: obj.y + dy,
          });
        });
      }}
      onDragStop={(e, d) => {
        if (selectedObjectIds.has(box.id) && selectedObjectIds.size > 1) {
          return; // already handled during drag
        }

        handleBoxChange({
          ...box,
          x: d.x / scale,
          y: d.y / scale,
        });
      }}
      onResizeStop={(e, dir, ref, delta, pos) => {
        handleBoxChange({
          ...box,
          width: ref.offsetWidth / scale, // ✅ FIX
          height: ref.offsetHeight / scale, // ✅ FIX
          x: pos.x / scale,
          y: pos.y / scale,
        });
      }}
    >
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setCanDrag(false)}
        style={{
          width: "100%",
          height: "100%",
          userSelect: "none",
          border:
            !thumbnail && active
              ? "1px solid #604cc3"
              : "1px solid transparent",
          boxSizing: "border-box", // ✅ FIX

          position: "absolute",
          display: "flex",
          justifyContent: "top",
          alignItems: "start",
          gap: 10 * scale + "px",
        }}
      >
        {!thumbnail && active && (
          <>
            <LockTextboxBtn
              handleBoxChange={handleBoxChange}
              scale={scale}
              box={box}
            />
            <DuplicateTextboxBtn
              duplicateTextbox={duplicateTextbox}
              slide_id={slide_id}
              scale={scale}
              box={box}
            />

            <DeleteTextboxBtn
              handleDeleteTextbox={handleDeleteTextbox}
              scale={scale}
            />
          </>
        )}

        {type === "option" && (
          <CheckBox
            setSelectedOption={setSelectedOption}
            selectedOptionId={selectedOptionId}
            box={box}
            scale={scale}
            slide_id={slide_id}
          />
        )}

        {type === "option" && (
          <div
            contentEditable={false}
            style={{
              width: 10 * scale,
              height: 10 * scale,
              padding: 2 * scale,
              fontSize: box.font * scale + "px",
              outline: "none",
              cursor: thumbnail
                ? "default"
                : !box.locked && canDrag
                ? "move"
                : "text",
              WebkitUserSelect: "none",
              msUserSelect: "none",
              userSelect: "none",
            }}
          >
            {optionIndex >= 0 ? String.fromCharCode(65 + optionIndex) : "?"}.
          </div>
        )}

        <div
          ref={textRef}
          // onDoubleClick={(e) => {
          //   e.target.contentEditable = true;
          // }}
          onInput={(e) => {
            const html = e.currentTarget.innerHTML;
            handleBoxChange({
              ...box,
              text: html === "" || html === "<br>" ? "&nbsp;" : html,
            });
          }}
          contentEditable={thumbnail ? false : !canDrag}
          // contentEditable={active}
          suppressContentEditableWarning
          onPaste={handlePastePlainText}
          style={{
            width: box.width * scale,
            height: box.height * scale,

            paddingTop: 2 * scale,
            paddingBottom: 2 * scale,
            paddingLeft: 15 * scale,
            paddingRight: 2 * scale,
            fontSize: box.font * scale + "px",
            outline: "none",
            cursor: thumbnail
              ? "default"
              : !box.locked && canDrag
              ? "move"
              : "text",
            WebkitUserSelect: "none", // Safari
            msUserSelect: "none", // IE 10–11
            userSelect: "none", // Standard
          }}
        ></div>
      </div>
    </Rnd>
  );
};

export { Textbox };
