import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import axios from "axios";
import "../asset/message.css";

type RawMessage = {
  _id?: string;
  sender: string;
  receiver: string;
  message: string;
  messageAt: string; // ISO timestamp
};

type Detail = { email: string; fullname: string };

type Store = {
  details: Detail[];     // [{ email, fullname }, ...]
  unique: string[];      // [ "peer1@example.com", ... ] (peers who exchanged messages)
  messages: RawMessage[]; // all messages
  email?: string;        // local user email
  fullname?: string;     // local user fullname
};

const DEFAULT_ICON = "https://cdn-icons-png.flaticon.com/512/847/847969.png";

/**
 * Message component:
 * - left list: shows people from `details` (fullname + email). If there is an existing last message
 *   we show a preview. Search matches fullname OR email.
 * - clicking any person selects it as the chat peer (and ensures they're in store.unique).
 * - right side: conversation between local user and selected peer, composed from store.messages.
 * - sending is optimistic and reconciles with server response.
 */
export default function Message() {
  const [store, setStore] = useState<Store>({ details: [], unique: [], messages: [] });
  const [selectedPeer, setSelectedPeer] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [search, setSearch] = useState("");

  // read logged-in user info once
  let userdata: any = localStorage.getItem("user");
  userdata = userdata ? JSON.parse(userdata) : { email: "", fullname: "" };
const token = localStorage.getItem("token");
  // fetch payload once
useEffect(() => {
  let intervalId: number | null = null;
  let controller: AbortController | null = null; // ✅ explicitly typed
  const POLL_MS = 5000;

  const fetchAll = async () => {
    if (controller) controller.abort(); // cancel previous
    controller = new AbortController(); // new controller for new request

    try {
      const res = await axios.get<Store>(`http://localhost:5000/api/v1/messages`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: controller.signal,
      });

      const data = res.data ?? { details: [], unique: [], messages: [] };
      const details = Array.isArray(data.details) ? data.details : [];
      const unique = Array.isArray(data.unique) ? data.unique : [];
      const messages = Array.isArray(data.messages) ? data.messages : [];

      setStore({
        details,
        unique,
        messages,
        email: data.email ?? userdata.email,
        fullname: data.fullname ?? userdata.fullname,
      });

      if (!selectedPeer && unique.length > 0) setSelectedPeer(unique[0]);
    } catch (err: any) {
      if (err?.name === "CanceledError" || err?.name === "AbortError") return;
      console.error("Failed to fetch messages payload:", err);
    }
  };

  const handleVisibility = () => {
    if (document.hidden) {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    } else {
      fetchAll();
      if (!intervalId) intervalId = window.setInterval(fetchAll, POLL_MS);
    }
  };

  fetchAll();
  intervalId = window.setInterval(fetchAll, POLL_MS);
  document.addEventListener("visibilitychange", handleVisibility);

  return () => {
    if (intervalId) clearInterval(intervalId);
    document.removeEventListener("visibilitychange", handleVisibility);
    if (controller) controller.abort(); // ✅ safely cleanup last request
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, []);


  // Helper: look up fullname from details array
  const getFullname = (email: string) => {
    const d = store.details.find((x) => x.email === email);
    return d?.fullname ?? (email ? email.split("@")[0] : "Unknown");
  };

  // Build unified list for left panel:
  //  - include everyone from details (except self),
  //  - ensure peers who've messaged are included,
  //  - dedupe by email and keep order: 1) most recent message peers, 2) rest from details
  const localEmail = store.email ?? userdata.email ?? "";

  // last message timestamp by peer (used to sort)
  const lastMsgByPeer: Record<string, string> = {};
  (store.messages || []).forEach((m) => {
    const peer = m.sender === localEmail ? m.receiver : m.sender;
    if (!peer) return;
    const existing = lastMsgByPeer[peer];
    if (!existing || new Date(m.messageAt) > new Date(existing)) {
      lastMsgByPeer[peer] = m.messageAt;
    }
  });

  // peers from messages sorted by last message (desc)
  const peersFromMessages = Array.from(new Set((store.unique || []).filter((p) => p !== localEmail)));
  peersFromMessages.sort((a, b) => {
    const ta = lastMsgByPeer[a] ? new Date(lastMsgByPeer[a]).getTime() : 0;
    const tb = lastMsgByPeer[b] ? new Date(lastMsgByPeer[b]).getTime() : 0;
    return tb - ta;
  });

  // remaining people from details (exclude ones already in peersFromMessages and self)
  const remainingFromDetails = (store.details || [])
    .map((d) => d.email)
    .filter((e) => e && e !== localEmail && !peersFromMessages.includes(e));

  // final combined list (peers with chats first, then other details)
  const combinedList = [...peersFromMessages, ...remainingFromDetails];

  // Apply search: match fullname OR email
  const filteredList = combinedList.filter((email) => {
    const fullname = getFullname(email).toLowerCase();
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return fullname.includes(q) || email.toLowerCase().includes(q);
  });

  // Conversation (messages between local user and selected peer), oldest -> newest
  const conversation = (store.messages || [])
    .filter((m) => selectedPeer && ((m.sender === localEmail && m.receiver === selectedPeer) || (m.sender === selectedPeer && m.receiver === localEmail)))
    .sort((a, b) => new Date(a.messageAt).getTime() - new Date(b.messageAt).getTime());

  // Scroll to bottom (no useRef) using DOM id anchor
  React.useEffect(() => {
    setTimeout(() => {
      const el = document.getElementById("messages-end");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }, 40);
  }, [conversation.length, selectedPeer]);

  // last message preview helper
  const lastMessageForPeer = (peer: string) => {
    return (store.messages || [])
      .filter((m) => (m.sender === peer && m.receiver === localEmail) || (m.sender === localEmail && m.receiver === peer))
      .sort((a, b) => new Date(b.messageAt).getTime() - new Date(a.messageAt).getTime())[0];
  };

  // clicking a person: select and ensure they appear in unique list
  const onPickPerson = (email: string) => {
    setSelectedPeer(email);
    setStore((s) => {
      if (!s.unique.includes(email) && email !== s.email) {
        return { ...s, unique: [...s.unique, email] };
      }
      return s;
    });
  };

  // send message optimistic + reconcile
  const handleSend = async () => {
    if (!newMessage.trim() || !selectedPeer) return;
    const payload: RawMessage = {
      sender: localEmail,
      receiver: selectedPeer,
      message: newMessage.trim(),
      messageAt: new Date().toISOString(),
    };

    // optimistic append
    setStore((s) => ({ ...s, messages: [...s.messages, payload], unique: Array.from(new Set([...s.unique, selectedPeer])) }));
    setNewMessage("");

    try {
      const res = await axios.post<RawMessage>("http://localhost:5000/api/v1/messages", payload);
      const returned = res.data;
      if (returned && returned.messageAt) {
        setStore((s) => {
          const filtered = s.messages.filter(
            (m) =>
              !(
                m.sender === payload.sender &&
                m.receiver === payload.receiver &&
                m.message === payload.message &&
                m.messageAt === payload.messageAt
              )
          );
          const uniq = Array.from(new Set([...s.unique, returned.sender, returned.receiver]));
          return { ...s, messages: [...filtered, returned], unique: uniq };
        });
      }
    } catch (err) {
      console.error("Failed to send message:", err);
      // keep optimistic message (you can add error UI later)
    }
  };

  // utility short name
  const shortName = (email: string) => {
    const f = getFullname(email);
    return f || (email ? email.split("@")[0] : "Unknown");
  };

  return (
    <div className="container-fluid mt-3" style={{ height: "88vh" }}>
      <div className="row h-100 border rounded shadow-sm message-wrapper">
        {/* LEFT: People list */}
        <div className="col-md-4 border-end p-0 d-flex flex-column bg-light">
          <div className="p-3 border-bottom bg-white">
            <input
              type="text"
              className="form-control rounded-pill"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="list-group flex-grow-1 overflow-auto">
            {filteredList.length === 0 && <div className="p-3 text-muted">No people found</div>}

            {filteredList.map((peer) => {
              const last = lastMessageForPeer(peer);
              return (
                <button
                  key={peer}
                  className={`list-group-item list-group-item-action border-0 d-flex align-items-center ${selectedPeer === peer ? "active-user" : ""}`}
                  onClick={() => onPickPerson(peer)}
                >
                  <img src={DEFAULT_ICON} alt="profile" className="rounded-circle me-3 user-icon" />
                  <div style={{ flex: 1, textAlign: "left" }}>
                    <strong>{shortName(peer)}</strong>
                    <div className="text-muted small" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 160 }}>
                      {peer}
                    </div>
                    {last && <div className="text-muted small">{last.sender === localEmail ? "You: " : ""}{last.message.slice(0, 40)}</div>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT: conversation */}
        <div className="col-md-8 d-flex flex-column p-0">
          <div className="chat-header px-3 py-2 d-flex align-items-center">
            <img src={DEFAULT_ICON} alt="profile" className="rounded-circle me-2 user-icon" />
            <div>
              <h6 className="mb-0">{selectedPeer ? shortName(selectedPeer) : "No chat selected"}</h6>
              <small className="text-muted">{selectedPeer ?? ""}</small>
            </div>
          </div>

          <div className="flex-grow-1 p-3 chat-body" style={{ overflowY: "auto" }}>
            {selectedPeer ? (
              conversation.length ? (
                conversation.map((msg, i) => (
                  <div key={msg._id ?? `${i}-${msg.messageAt}`} className={`d-flex mb-3 ${msg.sender === localEmail ? "justify-content-end" : "justify-content-start"}`}>
                    <div className={`chat-bubble ${msg.sender === localEmail ? "sent-bubble" : "received-bubble"}`} role="article">
                      <div>{msg.message}</div>
                      <div className="text-end small text-muted mt-1" style={{ fontSize: 11 }}>
                        {new Date(msg.messageAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-muted my-4">No messages yet — say hello 👋</div>
              )
            ) : (
              <div className="text-center text-muted my-4">Select a person on the left to start</div>
            )}
            <div id="messages-end" />
          </div>

          <div className="border-top bg-white p-2 d-flex align-items-center">
            <input
              type="text"
              className="form-control rounded-pill"
              placeholder={selectedPeer ? "Type a message..." : "Select a chat to send message"}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              disabled={!selectedPeer}
            />
            <button className="btn ms-2 rounded-pill px-4" onClick={handleSend} style={{ background: "#FF5C35", color: "white" }}>
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
