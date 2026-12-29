import { Provider } from "react-redux";
import "./App.css";
import Login from "./components/Login";
import Profile from "./components/Profile";
import Wrapper from "./components/Wrapper";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import appStore from "./utils/appStore";
import Feed from "./components/Feed";
import Connections from "./components/Connections";
import Requests from "./components/Requests";
import Chat from "./components/chat";
import ErrorPage from "./components/ErrorPage";

function App({ store = appStore }) {
  return (
    <>
      <Provider store={store}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Wrapper />}>
              <Route index element={<Navigate to="/feed" replace />} />
              <Route path="feed" element={<Feed />} />
              <Route path="login" element={<Login />} />
              <Route path="profile" element={<Profile />} />
              <Route path="connections" element={<Connections />} />
              <Route path="requests" element={<Requests />} />
              <Route path="chat/:targetUserId" element={<Chat />} />
              <Route
                path="error"
                element={
                  <ErrorPage
                    title="Something went wrong"
                    message="We couldn't complete that action, so you may still be logged in. Please try again."
                  />
                }
              />
              <Route
                path="*"
                element={
                  <ErrorPage
                    title="Page not found"
                    message="The page you're looking for doesn't exist."
                  />
                }
              />
            </Route>
          </Routes>
        </BrowserRouter>
      </Provider>
    </>
  );
}

export default App;
