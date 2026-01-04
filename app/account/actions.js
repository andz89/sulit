"use server";
// @/utils/supabase/server
import { createClient } from "../../utils/supabase/server";
import { z } from "zod";
/**
 * SELECT user row from public.users
 */
export async function getUser() {
  const supabase = await createClient();

  const { data: authData } = await supabase.auth.getUser();
  const user = authData?.user;

  if (!user) return { data: null, error: "Not authenticated" };

  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return { data, error };
}

/**
 * INSERT user row ONLY if missing
 */

const createProfileSchema = z.object({
  user_name: z
    .string()
    .min(1, "Username is required")
    .max(12, "Username must be 12 characters or less")
    .regex(/^[A-Za-z0-9]+$/, "Only letters and numbers allowed"),

  phone: z.string().min(1, "Phone number is required"),
});

export const createProfile = async (formData) => {
  const supabase = await createClient();

  const { data: authData } = await supabase.auth.getUser();
  const user = authData?.user;

  // Extract fields
  const fullname = formData.get("fullname")?.toString() || "";
  const phone = formData.get("phone")?.toString() || "";
  const birthdate = formData.get("birthdate")?.toString() || "";
  /** ------------------------------------------
   * BLOCK VALIDATION - STOP ON FIRST FAILURE
   * -------------------------------------------*/

  // 1️⃣ Username is empty
  if (!fullname.trim()) {
    return { data: null, error: "Full name cannot be empty." };
  }

  // 2️⃣ Username > 12 chars
  if (fullname.length > 20) {
    return { data: null, error: "Full name must not exceed 20 characters." };
  }

  // 3️⃣ Username contains invalid characters
  if (!/^[A-Za-z0-9 ]+$/.test(fullname)) {
    return {
      data: null,
      error: "Full name can only contain letters, numbers, and spaces.",
    };
  }

  // 4️⃣ Phone required
  if (!phone.trim()) {
    return { data: null, error: "Phone number is required." };
  }

  /** ------------------------------------------
   * INSERT PROFILE
   * -------------------------------------------*/

  const { data, error } = await supabase
    .from("users")
    .insert({
      id: user.id,
      fullname,
      phone,
      birthdate,
      account_status: "active",
      user_metadata: {},
    })
    .select()
    .maybeSingle();

  return { data, error };
};

/**
 * UPDATE user row
 */

export async function updateUser(formData) {
  const supabase = await createClient();

  // Get auth user
  const { data: authData } = await supabase.auth.getUser();
  const user = authData?.user;

  if (!user) return { error: "Not authenticated" };

  // Read form values
  const fullname = formData.get("fullname");
  const phone = formData.get("phone");
  const birthdate = formData.get("birthdate");

  // Update DB
  const { data, error } = await supabase
    .from("users")
    .update({
      fullname,
      // user_description,
      phone, // 👈 Add more fields here
      birthdate,
      // facebook,
      // youtube,
    })
    .eq("id", user.id)
    .select();
  const updatedData = data?.[0];

  return { updatedData, error };
}
