import axios from "axios";
import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink, useNavigate } from "react-router";
import { BASE_URL } from "../utils/constants";
import { removeUser } from "../utils/userSlice";
import { removeConnections } from "../utils/connectionsSlice";
import { removeFeed } from "../utils/feedSlice";
import { emptyReqUsers } from "../utils/requestsSlice";

const pages = [
  { path: "/feed", label: "Feed" },
  { path: "/connections", label: "Connections" },
  { path: "/requests", label: "Requests" },
];

const headerLinkClass = ({ isActive }) =>
  `flex h-full items-center border-b-2 px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary ${
    isActive
      ? "border-primary text-primary"
      : "border-transparent text-base-content/70 hover:text-base-content"
  }`;

const menuLinkClass = ({ isActive }) =>
  `py-2.5 ${isActive ? "bg-primary/10 font-medium text-primary shadow-none" : ""}`;

const Navbar = () => {
  const navigate = useNavigate();
  const user = useSelector((store) => store.user);
  const dispatch = useDispatch();
  const dropdownRef = useRef(null);

  const closeMenu = () => {
    if (dropdownRef.current) {
      dropdownRef.current.open = false;
    }
  };

  // Close the menu on a click outside it or on Escape
  useEffect(() => {
    const handlePointerDown = (event) => {
      const menu = dropdownRef.current;
      if (menu?.open && !menu.contains(event.target)) menu.open = false;
    };

    const handleKeyDown = (event) => {
      const menu = dropdownRef.current;
      if (event.key !== "Escape" || !menu?.open) return;
      menu.open = false;
      menu.querySelector("summary").focus();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    closeMenu();

    try {
      await axios.post(
        `${BASE_URL}/logout`,
        {},
        { withCredentials: true },
      );
      dispatch(removeUser());
      dispatch(removeConnections());
      dispatch(removeFeed());
      dispatch(emptyReqUsers());
      navigate("/login");
    } catch {
      navigate("/error");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-base-300 bg-base-100">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          to="/feed"
          className="flex items-center gap-2.5 rounded-field text-xl font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <img src="/favicon.svg" alt="" className="h-7 w-7" />
          <span>
            Dev<span className="text-primary">Tinder</span>
          </span>
        </Link>

        {user && (
          <div className="flex h-full items-center gap-4">
            <nav aria-label="Main" className="hidden h-full md:flex">
              {pages.map(({ path, label }) => (
                <NavLink key={path} to={path} className={headerLinkClass}>
                  {label}
                </NavLink>
              ))}
            </nav>

            <details ref={dropdownRef} className="group dropdown dropdown-end">
              <summary
                aria-label="Account menu"
                className="flex cursor-pointer list-none rounded-full ring-2 ring-base-300 ring-offset-2 ring-offset-base-100 transition-shadow hover:ring-primary/50 focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-primary group-open:ring-primary"
              >
                <img
                  src={user.photoUrl}
                  alt=""
                  className="h-10 w-10 rounded-full bg-base-200 object-cover"
                />
              </summary>

              <div className="dropdown-content mt-4 w-64 rounded-box border border-base-300 bg-base-100 shadow-lg">
                <div className="border-b border-base-300 px-5 py-4">
                  <p className="truncate font-semibold">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="truncate text-sm text-base-content/70">{user.email}</p>
                </div>

                <ul className="menu w-full p-2">
                  {pages.map(({ path, label }) => (
                    <li key={path} className="md:hidden">
                      <NavLink to={path} onClick={closeMenu} className={menuLinkClass}>
                        {label}
                      </NavLink>
                    </li>
                  ))}
                  <li>
                    <NavLink to="/profile" onClick={closeMenu} className={menuLinkClass}>
                      Profile
                    </NavLink>
                  </li>
                </ul>

                <ul className="menu w-full border-t border-base-300 p-2">
                  <li>
                    <button type="button" onClick={handleLogout} className="py-2.5">
                      Logout
                    </button>
                  </li>
                </ul>
              </div>
            </details>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
