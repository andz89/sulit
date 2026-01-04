"use server";

import { createClient } from "../../utils/supabase/server";
import { z } from "zod";
import { redirect } from "next/navigation";
// Zod schema for updating email
const UpdateEmailSchema = z.object({
  new_email: z.string().email("Invalid email format"),
});

// Zod schema for updating password
const UpdatePasswordSchema = z.object({
  current_password: z.string().min(6, "Password must be at least 6 characters"),
  new_password: z.string().min(6, "Password must be at least 6 characters"),
});
export async function updateEmail(formData) {
  const supabase = await createClient();

  const { data: authData } = await supabase.auth.getUser();
  const user = authData?.user;

  if (!user) return { error: "Not authenticated. Please log in again." };

  const updateData = {
    new_email: formData.get("new_email"),
  };

  // Validate
  const validation = UpdateEmailSchema.safeParse(updateData);
  if (!validation.success) {
    return { error: validation.error.errors[0].message };
  }

  const { new_email } = validation.data;

  // Update email (Supabase will send a verification link)
  const { error: updateError } = await supabase.auth.updateUser({
    email: new_email,
  });

  if (updateError) {
    return { error: updateError.message };
  }

  redirect("/account?updated=1");
}
export async function updatePassword(formData) {
  const supabase = await createClient();

  const { data: authData } = await supabase.auth.getUser();
  const user = authData?.user;

  if (!user) return { error: "Not authenticated. Please log in again." };

  const updateData = {
    current_password: formData.get("current_password"),
    new_password: formData.get("new_password"),
  };

  // Validate
  const validation = UpdatePasswordSchema.safeParse(updateData);
  if (!validation.success) {
    return { error: validation.error.errors[0].message };
  }

  const { new_password } = validation.data;

  // Re-authenticate user
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: updateData.current_password,
  });

  if (signInError) {
    return { error: "Incorrect current password." };
  }

  // Update password
  const { error: updateError } = await supabase.auth.updateUser({
    password: new_password,
  });

  if (updateError) {
    return { error: updateError.message };
  }
  console.log("success");
  await supabase.auth.signOut();
  // Redirect to login
  redirect("/login");
}
