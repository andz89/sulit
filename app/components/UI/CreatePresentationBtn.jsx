"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  createPresentation,
  createInitialSlide,
} from "../../slides/[presentationId]/actions";
import { useSlidesStore } from "../../store/useStore";

const SlidePresentation = ({ userID }) => {
  const router = useRouter();

  const addSlide = useSlidesStore((s) => s.addSlide);
  const setPresentationId = useSlidesStore((s) => s.setPresentationId);
  const setSlidesData = useSlidesStore((s) => s.setSlidesData);

  const handleNewPresentation = async () => {
    const presentation = await createPresentation(userID);

    // reset local store
    setPresentationId(presentation.id);
    // setSlidesData([]);
    // addSlide(createEmptySlide());

    // 👇 navigate to canvas page
    router.push(`/slides/${presentation.id}`);
  };

  return (
    <div
      onClick={handleNewPresentation}
      className="bg-gray-100 p-4 text-2xl rounded shadow-sm cursor-pointer"
    >
      Create Slides +
    </div>
  );
};

export default SlidePresentation;
