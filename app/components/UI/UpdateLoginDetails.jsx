"use client";

import { useState } from "react";

export default function UpdateLoginDetails({
  authUser,
  updateEmail,
  updatePassword,
}) {
  const [passwordError, setPasswordError] = useState("");
  const [emailError, setEmailError] = useState("");

  const handleChangePassword = async (formData) => {
    const error = await updatePassword(formData);
    setPasswordError(error);
  };
  const handleChangeEmail = async (formData) => {
    const error_email = await updateEmail(formData);
    setEmailError(error_email);
  };
  // Email states
  const [currentEmail] = useState(authUser.email);
  const [newEmail, setNewEmail] = useState("");

  // Password states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // Toggle visibility
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);

  return (
    <div className="mt-4 flex flex-col gap-6 border p-5 w-[350px] rounded-md">
      {/* ---------------- EMAIL UPDATE FORM ---------------- */}
      <form action={handleChangeEmail} className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Update Email</h2>

        {/* Current Email */}
        <div className="flex flex-col gap-1">
          <label className="text-md font-medium">Current Email</label>
          <input
            name="email"
            type="email"
            readOnly
            value={currentEmail}
            className="border border-neutral-400 w-full p-2 rounded-lg bg-neutral-200 text-neutral-700 cursor-not-allowed"
          />
        </div>

        {/* New Email */}
        <div className="flex flex-col gap-1">
          <label className="text-md font-medium">New Email</label>
          <input
            name="new_email"
            type="email"
            required
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="name@domain.com"
            className="border border-neutral-400 w-full p-2 rounded-lg focus:outline focus:outline-gray-400"
          />
        </div>

        <p className="text-red-600 text-center">
          {emailError.error ?? emailError.error}
        </p>
        <button className="bg-primary text-white font-medium rounded-lg shadow-sm p-2 w-full">
          Update Email
        </button>
      </form>

      {/* ---------------- PASSWORD UPDATE FORM ---------------- */}
      <form action={handleChangePassword} className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Update Password</h2>

        {/* Current Password */}
        <div className="flex flex-col gap-1">
          <label className="text-md font-medium">Current Password</label>
          <div className="relative">
            <input
              name="current_password"
              type={showCurrentPass ? "text" : "password"}
              placeholder="••••••••"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="border border-neutral-400 w-full p-2 rounded-lg focus:outline focus:outline-gray-400"
            />
            <button
              type="button"
              onClick={() => setShowCurrentPass((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-neutral-600 hover:text-black"
            >
              {showCurrentPass ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        {/* New Password */}
        <div className="flex flex-col gap-1">
          <label className="text-md font-medium">New Password</label>
          <div className="relative">
            <input
              name="new_password"
              type={showNewPass ? "text" : "password"}
              placeholder="••••••••"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="border border-neutral-400 w-full p-2 rounded-lg focus:outline focus:outline-gray-400"
            />
            <button
              type="button"
              onClick={() => setShowNewPass((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-neutral-600 hover:text-black"
            >
              {showNewPass ? "Hide" : "Show"}
            </button>
          </div>
        </div>
        <p className="text-red-600 text-center">
          {passwordError.error ?? passwordError.error}
        </p>
        <button className="bg-primary text-white font-medium rounded-lg shadow-sm p-2 w-full">
          Update Password
        </button>
      </form>
    </div>
  );
}
