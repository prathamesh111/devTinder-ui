const UserCard = ({ user, large = false, children }) => {
  const { firstName, lastName, photoUrl, about, gender } = user;

  const aboutWords = about?.trim().split(/\s+/) ?? [];
  const shortAbout =
    aboutWords.length > 150
      ? `${aboutWords.slice(0, 150).join(" ")}…`
      : about;

  return (
    <article
      className={`card h-full w-full overflow-hidden rounded-3xl border border-base-300 bg-base-100 shadow-xl ${
        large ? "" : "transition-shadow hover:shadow-lg"
      }`}
    >
      <figure className={large ? "px-4 pt-4" : "pt-6"}>
        <img
          className={
            large
              ? "aspect-[4/3] w-full rounded-2xl object-cover"
              : "h-24 w-24 rounded-full object-cover ring-4 ring-primary/10"
          }
          src={photoUrl}
          alt={firstName}
        />
      </figure>
      <div className={`card-body gap-2 p-5 ${large ? "sm:p-6" : ""}`}>
        <h2 className="card-title justify-center text-center">
          {firstName + " " + lastName}
        </h2>
        {gender && (
          <p className="text-center text-sm capitalize text-base-content/60">
            {gender}
          </p>
        )}
        {about && (
          <section className="space-y-1">
            {large && <h3 className="text-sm font-semibold">About</h3>}
            <p
              className={`text-sm leading-relaxed text-base-content/75 ${
                large ? "" : "line-clamp-3"
              }`}
            >
              {large ? shortAbout : about}
            </p>
          </section>
        )}
        {children && (
          <div
            className={`card-actions mt-auto justify-center pt-3 ${
              large ? "flex-nowrap" : ""
            }`}
          >
            {children}
          </div>
        )}
      </div>
    </article>
  );
};

export default UserCard;
