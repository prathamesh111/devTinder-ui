import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router";
import { createSocketConnection } from "../utils/socket";

const Chat = () => {
  const [message] = useState([{ text: "hello world" }]);
  const [newMessage, setNewMessage] = useState("");
  const { targetUserId } = useParams();
  const user = useSelector((store) => store.user);
  const userID = user?._id;
  const firstName = user?.firstName;

  const sendMessage = (msg) => {
    if (!msg.trim()) return; // Prevent sending empty messages

    console.log("Sending message:", msg);

    const socket = createSocketConnection();

    socket.emit("sendMessage", {
      firstname: user.firstName,
      userId: userID,
      targetUserId,
      text: msg,
    });
  };

  useEffect(() => {
    if (!userID) return;
    const socket = createSocketConnection();
    //as soon as the component mounts, we want to join the chat room with the target user

    socket.emit("joinChat", {
      firstname: firstName,
      userId: userID,
      targetUserId,
    });

    return () => {
      socket.disconnect();
    };
  }, [userID, firstName, targetUserId]);

  return (
    <section className="mx-auto my-6 flex h-[min(76dvh,48rem)] min-h-[28rem] w-full max-w-3xl flex-col overflow-hidden rounded-box border border-base-300 bg-base-100 shadow-xl">
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
        {message.map((msg, index) => (
          <div key={index} className="chat chat-start">
            <div className="chat-bubble">{msg.text}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-2 border-t border-base-300 p-3">
        <label className="sr-only" htmlFor="chat-message">
          Message
        </label>
        <input
          className="input input-bordered min-w-0 flex-1"
          id="chat-message"
          placeholder="Write a message..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
        />
        <button
          onClick={() => sendMessage(newMessage)}
          className="btn btn-primary"
          type="button"
        >
          Send
        </button>
      </div>
    </section>
  );
};

export default Chat;
