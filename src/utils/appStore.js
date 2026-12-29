import userReducer from "./userSlice";
import feedReducer from "./feedSlice";
import connectionsReducer from "./connectionsSlice"
import requestsReducer from "./requestsSlice"
import { configureStore } from '@reduxjs/toolkit'

// Tests call this to get a fresh store each time
export const createAppStore = () => configureStore({
  reducer: {
    user: userReducer,
    feed: feedReducer,
    connections : connectionsReducer,
    requests : requestsReducer
  },
})

const appStore = createAppStore();

export default appStore;