import { useState } from "react";
import ProfilePreview from "./ProfilePreview";
import { BASE_URL } from "../utils/constants";
import axios from "axios";
import { useDispatch } from "react-redux";
import { addUser } from "../utils/userSlice";

const Field = ({ id, label, className = "", children }) => (
  <div className={`flex flex-col gap-1.5 ${className}`}>
    <label htmlFor={id} className="text-sm font-medium">
      {label}
    </label>
    {children}
  </div>
);

const ProfileForm = ({ user }) => {
  const [firstName, setfirstName] = useState(user.firstName);
  const [lastName, setlastName] = useState(user.lastName);
  const [age, setAge] = useState(user.age ?? "");
  const [about, setAbout] = useState(user.about ?? "");
  const [photoUrl, setPhotoUrl] = useState(user.photoUrl ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  // const [gender, setGender] = useState(user.gender);
  const [error, setError] = useState(null);

  const dispatch = useDispatch();

  const saveProfile = async (event) => {
    event.preventDefault();
    if (isSaving) return;

    setIsSaving(true);
    setError(null);
    setShowSuccess(false);

    try {
      const res = await axios.patch(
        `${BASE_URL}/profile/edit`,
        { firstName, lastName, age, about, photoUrl },
        { withCredentials: true },
      );
      dispatch(addUser(res.data.data));
      setShowSuccess(true);
    } catch (err) {
      setError(
        err.response?.data?.response || "Could not save your profile. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="mx-auto my-8 grid w-full max-w-5xl grid-cols-1 items-start gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div>
        <h1 className="text-2xl font-bold">Edit Profile</h1>
        <p className="mt-1 text-base-content/70">Tell other developers who you are.</p>

        <form
          onSubmit={saveProfile}
          onChange={() => setShowSuccess(false)}
          className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2"
        >
          <Field id="firstName" label="First Name">
            <input
              type="text"
              id="firstName"
              value={firstName}
              className="input w-full"
              onChange={(e) => setfirstName(e.target.value)}
              autoComplete="given-name"
              minLength={2}
              maxLength={30}
              required
            />
          </Field>
          <Field id="lastName" label="Last Name">
            <input
              type="text"
              id="lastName"
              value={lastName}
              className="input w-full"
              onChange={(e) => setlastName(e.target.value)}
              autoComplete="family-name"
              required
            />
          </Field>
          <Field id="age" label="Age">
            <input
              type="number"
              id="age"
              value={age}
              className="input w-full"
              onChange={(e) => setAge(e.target.value)}
              min={18}
              max={99}
            />
          </Field>
          <Field id="photoUrl" label="Photo URL" className="sm:col-span-2">
            <input
              type="text"
              id="photoUrl"
              value={photoUrl}
              className="input w-full"
              onChange={(e) => setPhotoUrl(e.target.value)}
              placeholder="https://example.com/photo.jpg"
              required
            />
          </Field>
          <Field id="about" label="About" className="sm:col-span-2">
            <textarea
              id="about"
              value={about}
              className="textarea h-40 w-full resize-none"
              onChange={(e) => setAbout(e.target.value)}
              placeholder="What do you build, and who would you like to meet?"
            />
          </Field>

          <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-h-6 text-sm">
              {error && (
                <p className="font-medium text-red-700" role="alert">
                  {error}
                </p>
              )}
              {showSuccess && (
                <p className="font-medium text-green-700" role="status">
                  Your changes were saved successfully
                </p>
              )}
            </div>
            <button
              type="submit"
              className="btn btn-primary w-full shrink-0 sm:w-40"
              disabled={isSaving}
            >
              {isSaving ? "Saving…" : "Update Profile"}
            </button>
          </div>
        </form>
      </div>

      <aside
        aria-labelledby="preview-title"
        className="mx-auto w-full max-w-sm lg:sticky lg:top-24"
      >
        <h2 id="preview-title" className="mb-3 text-sm font-medium text-base-content/70">
          Profile Preview
        </h2>
        <ProfilePreview
          firstName={firstName}
          lastName={lastName}
          age={age}
          photoUrl={photoUrl}
          about={about}
        />
      </aside>
    </section>
  );
};

export default ProfileForm;
