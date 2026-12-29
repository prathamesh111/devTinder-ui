import { Outlet, useNavigate } from "react-router";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { BASE_URL } from "../utils/constants";
import { useDispatch, useSelector } from "react-redux";
import { addUser, removeUser } from "../utils/userSlice";
import { removeConnections } from "../utils/connectionsSlice";
import { removeFeed } from "../utils/feedSlice";
import { emptyReqUsers } from "../utils/requestsSlice";
import { useEffect, useLayoutEffect } from "react";
import axios from "axios";

const Wrapper = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const userData = useSelector((store) => store.user);

  // When any request returns 401, clear the cached data and go to login.
  // A layout effect, so it is ready before the pages send requests in useEffect.
  useLayoutEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (err) => {
        if (err.response?.status === 401) {
          dispatch(removeUser());
          dispatch(removeConnections());
          dispatch(removeFeed());
          dispatch(emptyReqUsers());
          navigate("/login", { replace: true });
        }
        return Promise.reject(err);
      },
    );

    return () => axios.interceptors.response.eject(interceptor);
  }, [dispatch, navigate]);

  useEffect(() => {
    if (userData) return;

    const fetchUser = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/profile/view`, {
          withCredentials: true,
        });
        dispatch(addUser(res.data));
      } catch (err) {
        if (err.response?.status === 401) return; // handled by the interceptor

        console.error("Failed to fetch the logged-in user:", err);
      }
    };

    fetchUser();
  }, [dispatch, navigate, userData]);

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Wrapper;
