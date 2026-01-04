import CreatePresentationBtn from "./components/UI/CreatePresentationBtn";
// import { createClient } from "../../utils/supabase/server";
import { createClient } from "../utils/supabase/server";

export default async function Page() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user;

  return (
    <div className=" ">
      <div className="flex justify-center items-center h-screen ">
        <CreatePresentationBtn userID={user?.id} />
      </div>
    </div>
  );
}
