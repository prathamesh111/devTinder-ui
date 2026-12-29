const makeUser = (_id, firstName, about) => ({
  _id,
  firstName,
  lastName: "Kumar",
  photoUrl: `https://example.com/${_id}.png`,
  about,
});

export const me = { ...makeUser("me", "Asha", "I like React"), email: "asha@example.com", age: 30 };
export const ravi = makeUser("u-ravi", "Ravi", "Backend developer");
export const meera = makeUser("u-meera", "Meera", "Mobile developer");
export const dev = makeUser("u-dev", "Dev", "Data engineer");

export const meeraRequest = { _id: "r-meera", fromUserId: meera, status: "interested" };
export const devRequest = { _id: "r-dev", fromUserId: dev, status: "interested" };
