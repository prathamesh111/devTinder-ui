import axios from "axios";

import { useDispatch, useSelector } from "react-redux";
import { addRequests } from "../utils/requestsSlice";
import { useEffect, useState } from "react";
import { BASE_URL } from "../utils/constants";
import UserCard from "./UserCard";
import {removeFromRequests} from "../utils/requestsSlice";
import {removeConnections} from "../utils/connectionsSlice";
import Loader from "./loader";

const Requests = () => {
  const dispatch = useDispatch();
  const requests = useSelector((store) => store.requests);
  const [error, setError] = useState(null);

  const reviewRequests = async (status, requestId) => {
    setError(null);

    try {
      await axios.post(
        `${BASE_URL}/request/review/${status}/${requestId}`,
        {},
        { withCredentials: true },
      );
      if(status === "accepted"){
        dispatch(removeConnections());
      }
      dispatch(
        removeFromRequests(requestId),
      );
    } catch {
      setError("Could not review the request. Please try again.");
    }
  };

  useEffect(() => {
    if (requests) return;

    const fetchRequests = async () => {
      try {
        const res = await axios.get(BASE_URL + "/users/requests/received", {
          withCredentials: true,
        });
        dispatch(addRequests(res.data.data));
      } catch {
        setError("Could not load requests. Please try again.");
      }
    };

    fetchRequests();
  }, [dispatch, requests]);

  if (error) return <div role="alert">{error}</div>;
  if (requests === null) return <Loader />;
  if (requests.length === 0) return <div>No requests found</div>;

  return (
    <div className="my-10 flex flex-col items-center gap-6 px-4">
      <h1 className="text-bold text-2xl">Requests</h1>
      <ul className="grid w-full max-w-6xl grid-cols-1 justify-items-center gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {requests.map((request) => {
          return (
            <li key={request._id} className="w-full">
              <UserCard user={request.fromUserId}>
                <button
                  type="button"
                  onClick={() => reviewRequests("rejected", request._id)}
                  className="btn btn-secondary"
                >
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => reviewRequests("accepted", request._id)}
                  className="btn btn-primary"
                >
                  Accept
                </button>
              </UserCard>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default Requests;
