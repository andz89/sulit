import React from "react";
import { useSlidesStore } from "../../store/useStore";
import { FiTrash2, FiLock, FiUnlock, FiCopy } from "react-icons/fi";
export const applyFormat = (tag) => {
  const sel = window.getSelection();
  if (!sel.rangeCount) return;
  const range = sel.getRangeAt(0);

  if (sel.isCollapsed) return;
  const nodes = range.cloneContents().childNodes;
  let shouldRemove = true;
  nodes.forEach((n) => {
    if (n.nodeType === 3) shouldRemove = false;
    if (n.nodeType === 1 && n.tagName !== tag.toUpperCase())
      shouldRemove = false;
  });
  if (shouldRemove) {
    document.execCommand(
      tag === "b" ? "bold" : tag === "i" ? "italic" : "underline"
    );
    return;
  }
  document.execCommand(
    tag === "b" ? "bold" : tag === "i" ? "italic" : "underline"
  );
};

export const ResizeHandle = ({ direction, active, locked, thumbnail }) => {
  const HANDLE_SIZE = 9;
  const BORDER_SIZE = 1;
  const OFFSET = HANDLE_SIZE / 2 + BORDER_SIZE;
  const addCornerValue = 12;
  const addMiddleValue = 7;
  const base = {
    width: HANDLE_SIZE,
    height: HANDLE_SIZE,
    background: "#fff",
    border: "1px solid #604cc3",
    // borderRadius: "50%",
    position: "absolute",
    zIndex: 20,
    pointerEvents: "auto", // ⭐ IMPORTANT
  };

  const positions = {
    topLeft: {
      top: -OFFSET + addCornerValue,
      left: -OFFSET + addCornerValue,
      cursor: "nwse-resize",
    },
    topRight: {
      top: -OFFSET + addCornerValue,
      right: -OFFSET + addCornerValue,
      cursor: "nesw-resize",
    },
    bottomLeft: {
      bottom: -OFFSET + addCornerValue,
      left: -OFFSET + addCornerValue,
      cursor: "nesw-resize",
    },
    bottomRight: {
      bottom: -OFFSET + addCornerValue,
      right: -OFFSET + addCornerValue,
      cursor: "nwse-resize",
    },

    top: {
      top: -OFFSET + addMiddleValue,
      left: "50%",
      transform: "translateX(-50%)",
      cursor: "ns-resize",
    },
    bottom: {
      bottom: -OFFSET + addMiddleValue,
      left: "50%",
      transform: "translateX(-50%)",
      cursor: "ns-resize",
    },
    left: {
      left: -OFFSET + addMiddleValue,
      top: "50%",
      transform: "translateY(-50%)",
      cursor: "ew-resize",
    },
    right: {
      right: -OFFSET + addMiddleValue,
      top: "50%",
      transform: "translateY(-50%)",
      cursor: "ew-resize",
    },
  };

  return (
    <>
      {!thumbnail && active && !locked && (
        <div style={{ ...base, ...positions[direction] }} />
      )}
    </>
  );
};
export const DeleteTextboxBtn = ({ handleDeleteTextbox, scale }) => {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        handleDeleteTextbox();
      }}
      style={{
        position: "absolute",
        top: -50 * scale,
        right: 13 * scale,
        zIndex: 9999, // 🔑 important
        fontSize: 27 * scale,
        padding: 4 * scale,
        background: "#c34c4cff",
        color: "#fff",
        border: "none",
        borderRadius: 4,
        cursor: "pointer",
      }}
    >
      <FiTrash2 />
    </button>
  );
};
export const DeleteSlideBtn = ({ scale, deleteSlide, slide_id }) => {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        console.log("sdf");
        deleteSlide(slide_id);
      }}
      style={{
        position: "absolute",
        top: 0 * scale,
        right: -40 * scale,

        fontSize: 22 * scale,
        padding: 4 * scale,
        background: "#c34c4cff",
        color: "#fff",
        border: "none",
        borderRadius: 4,
        cursor: "pointer",
      }}
    >
      <FiTrash2 />
    </button>
  );
};

export const LockTextboxBtn = ({ handleBoxChange, scale, box }) => {
  return (
    <button
      className="no-select"
      contentEditable={false}
      onClick={(e) => {
        // e.stopPropagation();

        const nextLocked = !box.locked;

        handleBoxChange({
          ...box,
          locked: nextLocked,
        });
      }}
      style={{
        position: "absolute",
        top: -50 * scale,
        right: 60 * scale,
        zIndex: 9999, // 🔑 important
        fontSize: 29 * scale,
        padding: 4 * scale,
        background: "#604cc3",
        color: "#fff",
        border: "none",
        borderRadius: 4,
        cursor: "pointer",
      }}
    >
      {box.locked ? <FiLock /> : <FiUnlock />}
    </button>
  );
};
export const DuplicateTextboxBtn = ({
  duplicateTextbox,
  scale,
  box,
  slide_id = { slide_id },
}) => {
  return (
    <button
      className="no-select"
      contentEditable={false}
      onClick={(e) => {
        // e.stopPropagation();
        duplicateTextbox(slide_id, box.id);
      }}
      style={{
        position: "absolute",
        top: -50 * scale,
        right: 110 * scale,
        zIndex: 9999, // 🔑 important
        fontSize: 28 * scale,
        padding: 4 * scale,
        background: "#604cc3",
        color: "#fff",
        border: "none",
        borderRadius: 4,
        cursor: "pointer",
      }}
    >
      <FiCopy />
    </button>
  );
};
export const CheckBox = ({
  slide_id,
  box,
  selectedOptionId,
  setSelectedOption,
  scale,
}) => {
  return (
    <input
      type="checkBox"
      name={`slide-options-${slide_id}`}
      checked={selectedOptionId === box.id}
      onChange={() => {
        setSelectedOption(slide_id, box.id);
      }}
      style={{
        position: "absolute",
        top: 10 * scale,
        left: -40 * scale,
        zIndex: 9999,
        width: 25 * scale,
        height: 25 * scale,
        cursor: "pointer",
      }}
    />
  );
};
export const DuplicateSlideBtn = ({
  scale,

  slide_id,
  duplicateSlide,
}) => {
  return (
    <button
      onClick={() => duplicateSlide(slide_id)}
      style={{
        position: "absolute",
        top: 30 * scale,
        right: -40 * scale,
        fontSize: 22 * scale,
        padding: 4 * scale,
        marginTop: 7 * scale,
        cursor: "pointer",
      }}
      className=" text-xs bg-gray-100  border rounded shadow"
    >
      <FiCopy />
    </button>
  );
};
