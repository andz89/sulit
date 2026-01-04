"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";

export default function UpdateUserData({
  user,
  authUser,
  updateUser,
  createProfile,
}) {
  const searchParams = useSearchParams();
  const updated = searchParams.get("updated");

  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [fullname, setFullname] = useState(user?.fullname || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [birthdate, setbirthdate] = useState(user?.birthdate || "");

  const [hasProfile, setHasProfile] = useState(user?.fullname);

  async function handleSaveChanges(formData) {
    const { updatedData, error } = await updateUser(formData);

    if (error?.message) {
      //database error appear here
      setError(error?.message);
    } else {
      if (error) {
        setError(error);
      } else {
        setFullname(updatedData?.fullname || "");
        setPhone(updatedData?.phone || "");
        setbirthdate(updatedData?.birthdate || "");
        setShowForm(false);
      }
    }
  }

  async function handleCreateProfile(formData) {
    const { data, error } = await createProfile(formData);
    if (error?.message) {
      //database error appear here
      setError(error?.message);
    } else {
      if (error) {
        setError(error);
      } else {
        setFullname(data?.fullname || "");
        setPhone(data?.phone || "");
        setShowForm(false);
        setHasProfile(data?.fullname || "");
        setbirthdate(data?.birthdate || "");
      }
    }
  }

  return (
    <div>
      {updated === "1" && (
        <div className="bg-green-100 border border-green-400 text-green-700 p-3 rounded mb-4">
          Your login details were updated. Please check your old email to verify
          the change.
        </div>
      )}
      <div className="border border-neutral-500 rounded-md shadow-sm px-4 py-8">
        <div className="flex items-center justify-center mb-5">
          <h3 className="text-2xl">Account</h3>
        </div>

        <div className="flex items-center flex-col gap-4 w-full">
          <div className="flex flex-col gap-1">
            <Image
              src="/avatar-icon.png"
              alt="My photo"
              width={80}
              height={80}
              className="mx-auto"
            />
            <span className="text-neutral-600 text-md">{authUser?.email}</span>

            <Link href="/update-login-details" className="text-center">
              <button className="bg-white border text-dark hover:bg-neutral-100 font-medium rounded text-xs shadow-sm py-1 px-1 cursor-pointer">
                Update Login Details
              </button>
            </Link>
          </div>
        </div>

        {showForm ? (
          <form
            action={hasProfile ? handleSaveChanges : handleCreateProfile}
            className="mt-4 flex flex-col gap-4 mt-12 rounded-md"
          >
            <h2 className="text-2xl py-2 text-center">
              {hasProfile ? "Edit Account Info" : "Create Profile"}
            </h2>

            {/* FULLNAME */}
            <label className="text-md">Full name</label>
            <input
              name="fullname"
              type="text"
              placeholder="Enter Full name"
              value={fullname}
              onChange={(e) => setFullname(e.target.value)}
              className="border border-neutral-500 w-full p-2 rounded-lg focus:outline focus:outline-gray-400"
            />
            {/* DATE OF BIRTH */}
            <label className="text-md">Date of Birth</label>
            <input
              name="birthdate"
              type="date"
              value={birthdate}
              onChange={(e) => setbirthdate(e.target.value)}
              className="border border-neutral-500 w-full p-2 rounded-lg focus:outline focus:outline-gray-400"
            />

            {/* PHONE */}
            <label className="text-md">Phone</label>
            <input
              name="phone"
              type="tel"
              placeholder="0919"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="border border-neutral-500 w-full p-2 rounded-lg mb-5 focus:outline focus:outline-gray-400"
            />
            <span className="text-center text-red-600">
              {" "}
              {error ? error : ""}
            </span>
            <button className="bg-primary text-white font-medium rounded shadow-sm p-2 w-full cursor-pointer">
              {hasProfile ? "Save Changes" : "Create Profile"}
            </button>
          </form>
        ) : (
          <div className="flex items-center flex-col gap-4 w-full">
            <div className="flex flex-col gap-1 mt-5">
              <div className="text-center py-3">
                <button
                  onClick={() => setShowForm(true)}
                  className="bg-primary text-white font-medium rounded text-sm shadow-sm py-1 px-2 cursor-pointer"
                >
                  {hasProfile ? "Update Profile" : "Create Profile"}
                </button>
              </div>

              {hasProfile && (
                <div className="flex flex-col justify-center">
                  <span className="text-neutral-600 text-md">
                    <span className="font-bold">Full name: </span>
                    {fullname}
                  </span>
                  <span className="text-neutral-600 text-md">
                    <span className="font-bold">Birthdate:</span>
                    {birthdate}
                  </span>
                  <span className="text-neutral-600 text-md">
                    <span className="font-bold">Phone: </span>
                    {phone}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
