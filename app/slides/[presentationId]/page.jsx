import Presentation from "../../components/UI/Presentation";

export default async function SlidePage({ params }) {
  const { presentationId } = await params;

  // load slides using presentationId
  return (
    <>
      <Presentation urlID={presentationId} />
    </>
  );
}
