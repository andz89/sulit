import React from "react";

import Link from "next/link";

import Image from "next/image";
import { logout } from "../../auth/actions";
import { createClient } from "@/utils/supabase/server";

const Header = async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  return (
    <div>
      <nav className="bg-neutral-primary bg-white   w-full   border-b-[1.5px] border-default border-neutral-300  ">
        <div className=" flex flex-wrap items-center justify-between mx-auto px-10 py-4 ">
          <Link href="/">
            <Image
              src="/tuki.png"
              alt="My photo"
              className="mx-auto"
              width={80}
              height={80}
            />
          </Link>

          <div className="flex items-center justify-between gap-4  ">
            {!data.user ? (
              <>
                <Link href="/signup">
                  <button className="  bg-primary text-white font-medium rounded shadow-sm p-2 w-full  cursor-pointer">
                    Sign up
                  </button>
                </Link>
                <Link href="/login">
                  <button className=" bg-secondary text-white font-medium rounded shadow-sm p-2 w-full  cursor-pointer">
                    Log in
                  </button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/">Home</Link>
                <Link href="/fullscreen">Fullscreen</Link>

                <Link href="/account">Account</Link>
                <form>
                  <button
                    formAction={logout}
                    className=" bg-secondary text-white font-medium rounded shadow-sm p-2 w-full"
                  >
                    logout
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </nav>
    </div>
  );
};

export default Header;
