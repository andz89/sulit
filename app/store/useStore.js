import { create } from "zustand";

export const useSlidesStore = create((set, get) => ({
  /* STATE */
  presentationId: null,
  slidesData: [],
  activeSlideId: "slide-1",
  activeObjectId: null,
  fontSize: null,
  selectedObjectIds: new Set(),

  // 👇 DIRTY TRACKING
  dirtySlideIds: new Set(),
  deletedSlideIds: new Set(), // ✅ REQUIRED
  setPresentationId: (id) => set({ presentationId: id }),
  /* ACTIONS */
  setSlidesData: (slides) =>
    set({
      slidesData: slides,
      dirtySlideIds: new Set(), // reset dirty on load
    }),

  setActiveSlide: (slideId) => set({ activeSlideId: slideId }),
  setSelectedObjects: (ids) => set({ selectedObjectIds: new Set(ids) }),

  toggleSelectedObject: (id) =>
    set((state) => {
      const next = new Set(state.selectedObjectIds);
      next.has(id) ? next.delete(id) : next.add(id);
      return { selectedObjectIds: next };
    }),

  clearSelectedObjects: () => set({ selectedObjectIds: new Set() }),
  alignSelectedObjects: (slideId, type) =>
    set((state) => {
      const slide = state.slidesData.find((s) => s.slide_id === slideId);
      if (!slide) return state;

      const selectedIds = state.selectedObjectIds;
      if (!selectedIds || selectedIds.size < 2) return state;

      const selected = slide.objects.filter((o) => selectedIds.has(o.id));

      if (selected.length < 2) return state;

      // compute group bounds
      const minX = Math.min(...selected.map((o) => o.x));
      const maxX = Math.max(...selected.map((o) => o.x + o.width));
      const minY = Math.min(...selected.map((o) => o.y));
      const maxY = Math.max(...selected.map((o) => o.y + o.height));

      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;

      const alignedObjects = slide.objects.map((obj) => {
        if (!selectedIds.has(obj.id)) return obj;

        switch (type) {
          case "left":
            return { ...obj, x: minX };

          case "right":
            return { ...obj, x: maxX - obj.width };

          case "centerX":
            return { ...obj, x: centerX - obj.width / 2 };

          case "top":
            return { ...obj, y: minY };

          case "bottom":
            return { ...obj, y: maxY - obj.height };

          case "centerY":
            return { ...obj, y: centerY - obj.height / 2 };

          default:
            return obj;
        }
      });

      const dirty = new Set(state.dirtySlideIds);
      dirty.add(slideId);

      return {
        slidesData: state.slidesData.map((s) =>
          s.slide_id === slideId ? { ...s, objects: alignedObjects } : s
        ),
        dirtySlideIds: dirty,
      };
    }),
  moveSelectedObjects: (slideId, dx, dy) =>
    set((state) => {
      const slide = state.slidesData.find((s) => s.slide_id === slideId);
      if (!slide) return state;

      const selectedIds =
        state.selectedObjectIds.size > 0
          ? state.selectedObjectIds
          : state.activeObjectId
          ? new Set([state.activeObjectId])
          : null;

      if (!selectedIds) return state;

      const selected = slide.objects.filter((o) => selectedIds.has(o.id));

      if (selected.length === 0) return state;

      const minX = Math.min(...selected.map((o) => o.x));
      const minY = Math.min(...selected.map((o) => o.y));
      const maxX = Math.max(...selected.map((o) => o.x + o.width));
      const maxY = Math.max(...selected.map((o) => o.y + o.height));

      let moveX = dx;
      let moveY = dy;

      if (minX + moveX < 0) moveX = -minX;
      if (maxX + moveX > 960) moveX = 960 - maxX;
      if (minY + moveY < 0) moveY = -minY;
      if (maxY + moveY > 600) moveY = 600 - maxY;

      const dirty = new Set(state.dirtySlideIds);
      dirty.add(slideId);

      return {
        slidesData: state.slidesData.map((s) =>
          s.slide_id === slideId
            ? {
                ...s,
                objects: s.objects.map((obj) =>
                  selectedIds.has(obj.id)
                    ? {
                        ...obj,
                        x: obj.x + moveX,
                        y: obj.y + moveY,
                      }
                    : obj
                ),
              }
            : s
        ),
        dirtySlideIds: dirty,
      };
    }),

  setActiveObject: (id) =>
    set((state) => {
      if (!id) {
        return { activeObjectId: null };
      }

      const slide = state.slidesData.find((s) =>
        s.objects.some((o) => o.id === id)
      );
      const obj = slide?.objects.find((o) => o.id === id);

      return {
        activeObjectId: id,
        fontSize: obj?.font ?? state.fontSize,
      };
    }),

  /* INTERNAL HELPER */
  markSlideDirty: (slideId) =>
    set((state) => {
      const dirty = new Set(state.dirtySlideIds);
      dirty.add(slideId);
      return { dirtySlideIds: dirty };
    }),

  /* SLIDE ACTIONS */

  addSlide: (slide) =>
    set((state) => {
      const dirty = new Set(state.dirtySlideIds);
      dirty.add(slide.slide_id);

      return {
        slidesData: [...state.slidesData, slide],
        dirtySlideIds: dirty,
      };
    }),

  addTextboxToSlide: (slideId, textbox) =>
    set((state) => {
      const dirty = new Set(state.dirtySlideIds);
      dirty.add(slideId);

      return {
        slidesData: state.slidesData.map((slide) =>
          slide.slide_id !== slideId
            ? slide
            : { ...slide, objects: [...slide.objects, textbox] }
        ),
        dirtySlideIds: dirty,
      };
    }),

  updateBox: (updatedBox, activeSlideId) =>
    set((state) => {
      const dirty = new Set(state.dirtySlideIds);
      dirty.add(activeSlideId);

      return {
        slidesData: state.slidesData.map((slide) =>
          slide.slide_id !== activeSlideId
            ? slide
            : {
                ...slide,
                objects: slide.objects.map((b) =>
                  b.id === updatedBox.id ? updatedBox : b
                ),
              }
        ),
        dirtySlideIds: dirty,
      };
    }),
  duplicateTextbox: (slideId, boxId) =>
    set((state) => {
      const slide = state.slidesData.find((s) => s.slide_id === slideId);
      if (!slide) return state;

      const original = slide.objects.find((o) => o.id === boxId);
      if (!original) return state;

      const duplicated = {
        ...original,
        id: `${original.id}-copy-${Date.now()}`, // ✅ unique
        x: original.x + 20, // 👈 offset so user can see it
        y: original.y + 20,
      };

      const dirty = new Set(state.dirtySlideIds);
      dirty.add(slideId);

      return {
        slidesData: state.slidesData.map((s) =>
          s.slide_id === slideId
            ? { ...s, objects: [...s.objects, duplicated] }
            : s
        ),
        activeObjectId: duplicated.id, // 👈 auto-select
        dirtySlideIds: dirty,
      };
    }),
  duplicateSlide: (slideId) =>
    set((state) => {
      const index = state.slidesData.findIndex((s) => s.slide_id === slideId);
      if (index === -1) return state;

      const original = state.slidesData[index];

      const newSlideId = `slide-${Date.now()}`;

      const duplicatedSlide = {
        ...original,
        slide_id: newSlideId,
        objects: original.objects.map((obj) => ({
          ...obj,
          id: `${obj.id}-copy-${Date.now()}`,
        })),
      };

      const slides = [...state.slidesData];
      slides.splice(index + 1, 0, duplicatedSlide); // 👈 insert after original

      const dirty = new Set(state.dirtySlideIds);
      dirty.add(newSlideId);

      return {
        slidesData: slides,
        activeSlideId: newSlideId, // 👈 focus duplicated slide
        activeObjectId: null,
        dirtySlideIds: dirty,
      };
    }),

  removeTextbox: (slideId, boxId) =>
    set((state) => {
      const dirty = new Set(state.dirtySlideIds);
      dirty.add(slideId);

      return {
        slidesData: state.slidesData.map((slide) =>
          slide.slide_id === slideId
            ? {
                ...slide,
                objects: slide.objects.filter((obj) => obj.id !== boxId),
              }
            : slide
        ),
        activeObjectId: null,
        dirtySlideIds: dirty,
      };
    }),
  deleteSlide: (slideId) =>
    set((state) => {
      if (state.slidesData.length <= 1) return state;

      const updatedSlides = state.slidesData.filter(
        (slide) => slide.slide_id !== slideId
      );

      const deleted = new Set(state.deletedSlideIds);
      deleted.add(slideId);
      const dirty = new Set(state.dirtySlideIds);
      dirty.add("__structure__"); // 👈 mark UI as dirty
      return {
        slidesData: updatedSlides,
        activeSlideId:
          state.activeSlideId === slideId
            ? updatedSlides[0]?.slide_id || null
            : state.activeSlideId,
        activeObjectId: null,
        deletedSlideIds: deleted, // ✅ track deletes
        dirtySlideIds: dirty, // ✅ now dirty = true
      };
    }),

  setSelectedOption: (slideId, optionBoxId) =>
    set((state) => {
      const dirty = new Set(state.dirtySlideIds);
      dirty.add(slideId);

      return {
        slidesData: state.slidesData.map((slide) =>
          slide.slide_id === slideId
            ? {
                ...slide,

                selectedOptionId: optionBoxId,
              }
            : slide
        ),
        dirtySlideIds: dirty,
      };
    }),

  reorderSlides: (fromIndex, toIndex) =>
    set((state) => {
      const slides = [...state.slidesData];
      const [moved] = slides.splice(fromIndex, 1);
      slides.splice(toIndex, 0, moved);
      return { slidesData: slides };
    }),

  setFontSize: (fontSize) =>
    set((state) => {
      if (!state.activeObjectId) return state;

      // find which slide contains the active object
      const slideWithObject = state.slidesData.find((slide) =>
        slide.objects.some((obj) => obj.id === state.activeObjectId)
      );

      if (!slideWithObject) return state;

      const dirty = new Set(state.dirtySlideIds);
      dirty.add(slideWithObject.slide_id);

      return {
        slidesData: state.slidesData.map((slide) =>
          slide.slide_id !== slideWithObject.slide_id
            ? slide
            : {
                ...slide,
                objects: slide.objects.map((obj) =>
                  obj.id === state.activeObjectId
                    ? { ...obj, font: fontSize }
                    : obj
                ),
              }
        ),
        dirtySlideIds: dirty,
      };
    }),

  /* AFTER SAVE */
  clearDirtySlides: () =>
    set({
      dirtySlideIds: new Set(),
      deletedSlideIds: new Set(),
    }),
}));
const useActiveFontSize = () =>
  useSlidesStore((state) => {
    if (!state.activeObjectId) return "";

    for (const slide of state.slidesData) {
      const obj = slide.objects.find((o) => o.id === state.activeObjectId);

      if (obj) {
        return typeof obj.font === "number" ? obj.font : "";
      }
    }

    return "";
  });

//create empty slide data
const createEmptySlide = () => ({
  slide_id: `slide-${Date.now()}`, // simple + reliable
  objects: [], // start empty
});
const createTextbox = (slideWidth, slideHeight) => {
  const width = slideWidth / 3;
  const height = slideHeight / 8;

  return {
    type: "textbox",
    id: `textbox-${Date.now()}`,
    x: (slideWidth - width) / 2,
    y: (slideHeight - height) / 2,
    width,
    height,
    text: "Title Text",
    locked: false,
    font: 28,
  };
};
const createTextboxOption = (slideWidth, slideHeight) => {
  const width = slideWidth / 3;
  const height = slideHeight / 8;

  return {
    type: "option",
    id: `textbox-${Date.now()}`,
    x: (slideWidth - width) / 2,
    y: (slideHeight - height) / 2,
    width,
    height,
    text: "Title Text choice",
    locked: false,
    font: 28,
  };
};
export {
  useActiveFontSize,
  createEmptySlide,
  createTextbox,
  createTextboxOption,
};
