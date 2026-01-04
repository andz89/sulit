import React from "react";

import { createClient } from "../../utils/supabase/server";

import { getUser, updateUser, createProfile } from "./actions";
import UpdateUserData from "../components/UI/UpdateUserData";

const Page = async () => {
  const supabase = await createClient();

  // Get the auth user
  const { data: authData } = await supabase.auth.getUser();
  const authUser = authData?.user;

  // Ensure DB row exists
  // await createUserIfMissing();

  // Fetch DB user row
  const { data: userRow } = await getUser();
  return (
    <div className="min-h-screen">
      <div className="mx-auto w-[350px] mt-15">
        <UpdateUserData
          user={userRow}
          authUser={authUser}
          updateUser={updateUser}
          createProfile={createProfile}
        />
      </div>
    </div>
  );
};

export default Page;
