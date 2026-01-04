"use server";

import { createClient } from "../../../utils/supabase/server";

export async function createPresentation(userId) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("presentations")
    .insert({
      title: "Untitled Presentation",
      description: "",
      prepared_by: userId,
    })
    .select()
    .single();

  if (error) throw error;

  return data; // 👈 this is the DB row
}

export async function saveSlides(presentationId, slides) {
  const supabase = await createClient();

  const slideArray = Array.isArray(slides) ? slides : [slides];

  const rows = slideArray.map((slide, index) => ({
    selectedOptionId: slide.selectedOptionId,
    slide_id: slide.slide_id,
    presentation_id: presentationId,
    order_index: index,
    name: slide.name ?? null,
    type: slide.type ?? null,
    background: slide.background ?? "#ffffff",
    objects: slide.objects ?? [], // must be JSON-compatible
  }));

  const { error } = await supabase.from("slides").upsert(rows, {
    onConflict: "presentation_id,slide_id",
  });

  if (error) throw error;
}

// Get slides by presentationId (only slides)
export async function getSlidesByPresentationId(presentationId) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("slides")
    .select(
      `
      slide_id,
      id,
      order_index,
      name,
      type,
         objects,
      background,
      selectedOptionId
   
    
    `
    )
    .eq("presentation_id", presentationId)
    .order("order_index", { ascending: true });
  console.log(data);
  if (error) throw error;

  return data.map((slide, index) => ({
    id: slide.id, // 👈 DB id (IMPORTANT)
    slide_id: slide.slide_id, // or keep a separate editor id if you want
    name: slide.name ?? `Slide ${index + 1}`,
    type: slide.type ?? "question",
    objects: slide.objects ?? [],
    background: slide.background ?? "#ffffff",
    selectedOptionId: slide.selectedOptionId,
  }));
}
export async function deleteSlidesFromDB(presentationId, slideIds) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("slides")
    .delete()
    .eq("presentation_id", presentationId)
    .in("slide_id", slideIds);

  if (error) {
    console.error("Failed to delete slides:", error);
    throw error;
  }
}
