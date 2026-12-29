import { useState } from "react";

const ProfilePreview = ({ firstName, lastName, age, photoUrl, about }) => {
  const [failedUrl, setFailedUrl] = useState(null);
  const hasPhoto = photoUrl && photoUrl !== failedUrl;

  return (
    <div className="rounded-3xl border border-base-300 bg-base-100 p-4 shadow-lg">
      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl bg-base-200">
        {hasPhoto ? (
          <img
            src={photoUrl}
            alt="Your profile"
            className="h-full w-full object-cover"
            onError={() => setFailedUrl(photoUrl)}
          />
        ) : (
          <p className="px-6 text-center text-sm text-base-content/70">
            This photo can't be loaded. Check the photo URL.
          </p>
        )}
      </div>

      <div className="px-2 pt-4 pb-2">
        <h3 className="truncate text-xl font-semibold">
          {`${firstName} ${lastName}`.trim() || "Your name"}
          {age && <span className="font-normal text-base-content/70">, {age}</span>}
        </h3>

        {/* Fixed height, so the card stays the same size while typing */}
        <div
          role="region"
          aria-label="About preview"
          tabIndex={0}
          className="mt-2 h-28 overflow-y-auto text-sm leading-relaxed wrap-anywhere text-base-content/75 focus-visible:outline-2 focus-visible:outline-primary"
        >
          {about || "Your about text will appear here."}
        </div>
      </div>
    </div>
  );
};

export default ProfilePreview;
