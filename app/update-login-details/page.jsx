import React from "react";

import { createClient } from "../../utils/supabase/server";
import UpdateLoginDetails from "../components/UI/UpdateLoginDetails";
import { updateEmail, updatePassword } from "./actions";
const page = async () => {
  const supabase = await createClient();

  // Get the auth user
  const { data: authData } = await supabase.auth.getUser();
  const authUser = authData?.user;

  return (
    <div className="min-h-screen">
      <div className="mx-auto w-[350px] mt-15">
        <UpdateLoginDetails
          authUser={authUser}
          updateEmail={updateEmail}
          updatePassword={updatePassword}
        />
      </div>
    </div>
  );
};

export default page;
