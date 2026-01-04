import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { revalidatePath } from "next/cache";

export async function createActionClient() {
  const cookieStore = await cookies(); // In actions/route handlers, this is writeable

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        // NEW API — writeable
        getAll() {
          return cookieStore
            .getAll()
            .map(({ name, value }) => ({ name, value }));
        },
        setAll(cookies) {
          cookies.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options); // <-- writes Set-Cookie headers
          });
        },
      },
    }
  );
}

export async function login(formData) {
  const supabase = await createClient_server();
  const data = {
    email: formData.get("email"),
    password: formData.get("password"),
  };

  const { error } = await supabase.auth.signInWithPassword(data);

  // If the error is "Email not confirmed"
  if (error?.message.includes("Email not confirmed")) {
    return error.message;
  }

  if (error) {
    return error.message;
  }

  revalidatePath("/", "layout");
  redirect("/");
}
