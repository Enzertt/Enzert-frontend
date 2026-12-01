"use client";

import Link from "next/link";
import { FormEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, Copy, CornerUpLeft, Forward, Pencil, Pin, Search, Send, SquarePen, Trash2, UserPlus, X } from "lucide-react";
import RequireAuth from "@/components/RequireAuth";
import { usePlayer } from "@/components/PlayerProvider";
import {
  addRoomMember,
  ChatMessage,
  ChatRoom,
  ChatSearch,
  createChatRoom,
  deleteChatMessage,
  forwardChatMessage,
  getChatMessages,
  getChatRooms,
  joinChatRoom,
  openDirectMessage,
  pinChatMessage,
  searchChat,
  sendChatMessage,
  updateChatMessage,
} from "@/lib/api";

function roomLabel(room: ChatRoom, me: string) {
  if (room.kind === "dm") {
    return room.members.find((member) => member.username !== me)?.username || room.name || "Direct message";
  }
  return room.name || "Room";
}

function roomDetail(room: ChatRoom) {
  if (room.kind === "general") return "Everyone in the archive";
  if (room.kind === "dm") return "Direct message";
  const names = room.members.map((member) => member.username).filter(Boolean);
  if (names.length === 0) return "Room";
  return `${names.length} ${names.length === 1 ? "person" : "people"} · ${names.join(", ")}`;
}

function initial(name: string) {
  return (name.trim()[0] || "?").toUpperCase();
}

function shortTime(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const diff = Date.now() - date.getTime();
  const minute = 60 * 1000;
  const hour = 60 * minute;
  if (diff < minute) return "now";
  if (diff < hour) return `${Math.floor(diff / minute)}m`;
  if (diff < 24 * hour) return `${Math.floor(diff / hour)}h`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function clockTime(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

function PeopleSearch({
  placeholder,
  onPick,
}: {
  placeholder: string;
  onPick: (username: string) => void;
}) {
  const [value, setValue] = useState("");
  const [hits, setHits] = useState<{ username: string }[]>([]);

  useEffect(() => {
    const q = value.trim();
    if (!q) {
      setHits([]);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void searchChat(q)
        .then((result) => {
          if (!cancelled) setHits(result.people);
        })
        .catch(() => {
          if (!cancelled) setHits([]);
        });
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [value]);

  return (
    <div>
      <input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full rounded-full border border-[#d7b5a0]/25 bg-[#120e0c] px-3 py-2 text-sm outline-none placeholder:text-[#72594d]"
      />
      {hits.length > 0 && (
        <ul className="mt-2 overflow-hidden rounded-xl border border-[#d7b5a0]/15">
          {hits.map((person) => (
            <li key={person.username}>
              <button
                type="button"
                onClick={() => {
                  onPick(person.username);
                  setValue("");
                  setHits([]);
                }}
                className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-[#241812]"
              >
                <Avatar name={person.username} className="h-8 w-8 text-xs" />
                <span className="min-w-0">
                  <span className="block truncate text-sm text-[#ead4c8]">{person.username}</span>
                  <span className="block text-[11px] text-[#8b6d5e]">Username</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Avatar({ name, className = "h-11 w-11 text-base" }: { name: string; className?: string }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full bg-[#542512] font-medium text-[#ead4c8] ${className}`}
      aria-hidden
    >
      {initial(name)}
    </span>
  );
}

function MessageMenu({
  anchor,
  mine,
  pinned,
  forwarding,
  rooms,
  showBar,
  onReply,
  onCopy,
  onForward,
  onPin,
  onEdit,
  onDelete,
  onPickRoom,
  onClose,
}: {
  anchor: HTMLElement;
  mine: boolean;
  pinned: boolean;
  forwarding: boolean;
  rooms: { id: string; label: string }[];
  showBar: boolean;
  onReply: () => void;
  onCopy: () => void;
  onForward: () => void;
  onPin: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onPickRoom: (id: string) => void;
  onClose: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState({ top: 64, left: 12, maxHeight: 280 });
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useLayoutEffect(() => {
    function placeMenu() {
      if (!anchor.isConnected) {
        closeRef.current();
        return;
      }
      const rect = anchor.getBoundingClientRect();
      const width = 196;
      const margin = 12;
      const header = document.querySelector("header");
      const topLimit = (header ? header.getBoundingClientRect().bottom : 56) + 8;
      const blockers = [window.innerHeight];
      document.querySelectorAll("nav.fixed, .fixed.bottom-16").forEach((node) => {
        const box = node.getBoundingClientRect();
        if (box.top > 0 && box.top < window.innerHeight) blockers.push(box.top);
      });
      const bottomLimit = Math.min(...blockers) - 8;
      const available = Math.max(120, bottomLimit - topLimit);
      const height = Math.min(panel.current?.scrollHeight || 240, available);
      let left = rect.left;
      if (left + width > window.innerWidth - margin) left = window.innerWidth - width - margin;
      if (left < margin) left = margin;
      let top = rect.bottom + 6;
      if (top + height > bottomLimit) {
        const above = rect.top - height - 6;
        top = above >= topLimit ? above : topLimit;
      }
      setPlace({ top, left, maxHeight: available });
    }
    placeMenu();
  }, [anchor, forwarding, mine, rooms.length, showBar]);

  useEffect(() => {
    let ready = false;
    const arm = window.setTimeout(() => {
      ready = true;
    }, 0);
    function onPointer(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (panel.current?.contains(target) || anchor.contains(target)) return;
      closeRef.current();
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") closeRef.current();
    }
    function onScroll(event: Event) {
      if (!ready) return;
      if (event.target instanceof Node && panel.current?.contains(event.target)) return;
      closeRef.current();
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      window.clearTimeout(arm);
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [anchor]);

  const row = "flex w-full items-center gap-3 px-3 py-2 text-left text-sm text-[#ead4c8] hover:bg-[#241812]";

  return createPortal(
    <div
      ref={panel}
      onMouseDown={(event) => event.stopPropagation()}
      style={{ top: place.top, left: place.left, maxHeight: place.maxHeight }}
      className="fixed z-50 w-[196px] overflow-y-auto rounded-xl border border-[#d7b5a0]/25 bg-[#171311] py-1 shadow-2xl"
    >
      {forwarding ? (
        <>
          <p className="px-3 py-2 text-xs uppercase tracking-[0.14em] text-[#9d7666]">Forward to</p>
          {rooms.length === 0 ? (
            <p className="px-3 py-2.5 text-sm text-[#c9a993]">No other room yet.</p>
          ) : (
            rooms.map((room) => (
              <button key={room.id} type="button" onClick={() => onPickRoom(room.id)} className={row}>
                {room.label}
              </button>
            ))
          )}
        </>
      ) : (
        <>
          <button type="button" onClick={onReply} className={row}>
            <CornerUpLeft size={16} />
            Reply
          </button>
          <button type="button" onClick={onCopy} className={row}>
            <Copy size={16} />
            Copy
          </button>
          <button type="button" onClick={onForward} className={row}>
            <Forward size={16} />
            Forward
          </button>
          <button type="button" onClick={onPin} className={row}>
            <Pin size={16} />
            {pinned ? "Unpin" : "Pin"}
          </button>
          {mine && (
            <div className="mt-1 border-t border-[#d7b5a0]/15 pt-1">
              <button type="button" onClick={onEdit} className={row}>
                <Pencil size={16} />
                Edit
              </button>
              <button type="button" onClick={onDelete} className={`${row} text-[#efb19d]`}>
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          )}
        </>
      )}
    </div>,
    document.body,
  );
}

function Chat() {
  const player = usePlayer();
  const showBar = Boolean(player.album && player.album.tracks[player.trackIndex]);
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [activeId, setActiveId] = useState("");
  const [mobileThread, setMobileThread] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [me, setMe] = useState("");
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [found, setFound] = useState<ChatSearch>({ people: [], rooms: [] });
  const [composing, setComposing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [roomName, setRoomName] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [menuId, setMenuId] = useState("");
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [reply, setReply] = useState<ChatMessage | null>(null);
  const [editing, setEditing] = useState<ChatMessage | null>(null);
  const [forwarding, setForwarding] = useState<ChatMessage | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  const gone = useRef(new Set<string>());

  function closeMenu() {
    setMenuId("");
    setMenuAnchor(null);
    setForwarding(null);
  }

  function keepMessages(list: ChatMessage[]) {
    const seen = new Set<string>();
    return list.filter((item) => {
      if (!item._id || seen.has(item._id) || gone.current.has(item._id)) return false;
      seen.add(item._id);
      return true;
    });
  }

  useEffect(() => {
    const stored = localStorage.getItem("user");
    const user = stored ? (JSON.parse(stored) as { username?: string }) : null;
    setMe(user?.username || "");
    void getChatRooms()
      .then((loaded) => {
        const requested = new URLSearchParams(window.location.search).get("room");
        setRooms(loaded);
        setActiveId((current) => {
          if (requested && loaded.some((room) => room._id === requested)) return requested;
          return current || loaded[0]?._id || "";
        });
        if (requested) setMobileThread(true);
      })
      .catch((loadError) => {
        setError(loadError instanceof Error ? loadError.message : "Could not open chat");
      });
  }, []);

  useEffect(() => {
    if (!activeId) return;
    let cancelled = false;
    const load = () => {
      void getChatMessages(activeId)
        .then((loaded) => {
          if (cancelled) return;
          setMessages(keepMessages(loaded));
          const last = loaded.at(-1);
          if (!last) return;
          setRooms((current) =>
            current.map((room) =>
              room._id === activeId
                ? {
                    ...room,
                    lastMessage: {
                      text: last.text,
                      createdAt: last.createdAt,
                      author: { username: last.author?.username || "Archivist" },
                    },
                  }
                : room,
            ),
          );
        })
        .catch(() => undefined);
    };
    load();
    const timer = window.setInterval(load, 4000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [activeId]);

  useEffect(() => {
    const node = scroller.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [activeId, messages.at(-1)?._id]);

  useEffect(() => {
    if (!menuId) return;
    if (messages.some((message) => message._id === menuId)) return;
    setMenuId("");
    setMenuAnchor(null);
    setForwarding(null);
  }, [messages, menuId]);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setFound({ people: [], rooms: [] });
      setSearching(false);
      return;
    }
    let cancelled = false;
    setSearching(true);
    const timer = window.setTimeout(() => {
      void searchChat(q)
        .then((result) => {
          if (!cancelled) setFound(result);
        })
        .catch(() => {
          if (!cancelled) setFound({ people: [], rooms: [] });
        })
        .finally(() => {
          if (!cancelled) setSearching(false);
        });
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  const active = rooms.find((room) => room._id === activeId);
  const openMessage = messages.find((message) => message._id === menuId) || null;
  const needle = query.trim().toLowerCase();
  const visible = needle
    ? rooms.filter((room) => {
        const label = roomLabel(room, me).toLowerCase();
        const members = (room.members || []).map((member) => (member.username || "").toLowerCase()).join(" ");
        return label.includes(needle) || members.includes(needle);
      })
    : rooms;
  const visibleIds = new Set(visible.map((room) => room._id));
  const otherRooms = found.rooms.filter((room) => !visibleIds.has(room._id));
  const height = showBar
    ? "h-[calc(100dvh-15.5rem)] md:h-[calc(100dvh-10.5rem)]"
    : "h-[calc(100dvh-9.5rem)] md:h-[calc(100dvh-5rem)]";

  function openRoom(id: string) {
    setActiveId(id);
    setMobileThread(true);
    setAdding(false);
    setError("");
    closeMenu();
  }

  function remember(room: ChatRoom) {
    setRooms((current) => {
      const without = current.filter((item) => item._id !== room._id);
      const general = room.kind === "general" ? room : without.find((item) => item.kind === "general");
      const rest = [room, ...without].filter((item) => !general || item._id !== general._id);
      return general ? [general, ...rest] : rest;
    });
    openRoom(room._id);
    setComposing(false);
    setRoomName("");
    setPicked([]);
    setQuery("");
  }

  async function startDirect(username: string) {
    try {
      remember(await openDirectMessage(username));
    } catch (dmError) {
      setError(dmError instanceof Error ? dmError.message : "Could not open that conversation");
    }
  }

  async function openFoundRoom(room: ChatSearch["rooms"][number]) {
    try {
      const already = rooms.some((item) => item._id === room._id);
      if (already || room.joined) {
        if (!already) remember(room);
        else openRoom(room._id);
        setQuery("");
        return;
      }
      remember(await joinChatRoom(room._id));
    } catch (joinError) {
      setError(joinError instanceof Error ? joinError.message : "Could not join that room");
    }
  }

  async function send(event?: FormEvent) {
    event?.preventDefault();
    const body = text.trim();
    if (!activeId || !body) return;
    try {
      if (editing) {
        const updated = await updateChatMessage(activeId, editing._id, body);
        setMessages((current) => current.map((item) => (item._id === updated._id ? updated : item)));
        setEditing(null);
      } else {
        const message = await sendChatMessage(activeId, body, reply?._id);
        setMessages((current) => keepMessages([...current, message]));
        setReply(null);
      }
      setText("");
      if (composer.current) composer.current.style.height = "auto";
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Could not send");
    }
  }

  async function copyMessage(message: ChatMessage) {
    try {
      await navigator.clipboard.writeText(message.text);
      closeMenu();
    } catch {
      setError("Could not copy that message");
    }
  }

  async function removeMessage(message: ChatMessage) {
    if (!activeId) return;
    try {
      await deleteChatMessage(activeId, message._id);
      gone.current.add(message._id);
      setMessages((current) => current.filter((item) => item._id !== message._id));
      closeMenu();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete the message");
    }
  }

  async function togglePin(message: ChatMessage) {
    if (!activeId) return;
    try {
      const updated = await pinChatMessage(activeId, message._id);
      setMessages((current) => current.map((item) => (item._id === updated._id ? updated : item)));
      closeMenu();
    } catch (pinError) {
      setError(pinError instanceof Error ? pinError.message : "Could not pin the message");
    }
  }

  async function forwardTo(destinationId: string) {
    if (!activeId || !forwarding) return;
    try {
      await forwardChatMessage(activeId, forwarding._id, destinationId);
      closeMenu();
      if (destinationId === activeId) {
        const loaded = await getChatMessages(activeId);
        setMessages(keepMessages(loaded));
      }
    } catch (forwardError) {
      setError(forwardError instanceof Error ? forwardError.message : "Could not forward the message");
    }
  }

  async function makeRoom(event: FormEvent) {
    event.preventDefault();
    try {
      remember(await createChatRoom(roomName.trim(), picked));
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Could not create the room");
    }
  }

  async function invite(username: string) {
    if (!active) return;
    try {
      const room = await addRoomMember(active._id, username);
      setRooms((current) => current.map((item) => (item._id === room._id ? { ...item, ...room } : item)));
      setAdding(false);
    } catch (inviteError) {
      setError(inviteError instanceof Error ? inviteError.message : "Could not add that person");
    }
  }

  return (
    <main className={`relative flex overflow-hidden bg-[#0c0908] text-[#ead4c8] ${height}`}>
      <section
        className={`${mobileThread ? "hidden" : "flex"} w-full shrink-0 flex-col border-[#d7b5a0]/15 bg-[#120e0c] md:flex md:w-[340px] md:border-r`}
      >
        <div className="flex items-center justify-between px-4 pb-2 pt-4">
          <h1 className="text-2xl font-bold tracking-tight text-[#ead4c8]">Chat</h1>
          <button
            type="button"
            aria-label="New chat"
            onClick={() => {
              setComposing(true);
              setError("");
            }}
            className="grid h-9 w-9 place-items-center rounded-full bg-[#241812] text-[#ead4c8] hover:bg-[#3a241c]"
          >
            <SquarePen size={16} />
          </button>
        </div>
        <div className="px-4 pb-3">
          <label className="flex items-center gap-2 rounded-full border border-[#d7b5a0]/25 bg-[#0c0908] px-3 text-[#c98f72]">
            <Search size={15} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name, username, or room"
              aria-label="Search by name, username, or room"
              className="min-w-0 flex-1 bg-transparent py-2 text-sm text-[#ead4c8] outline-none placeholder:text-[#72594d]"
            />
          </label>
        </div>
        <ul className="min-h-0 flex-1 overflow-y-auto">
          {needle && visible.length > 0 && (
            <li className="px-4 pb-1 pt-2 text-[11px] uppercase tracking-[0.14em] text-[#9d7666]">Your chats</li>
          )}
          {visible.map((room) => {
            const name = roomLabel(room, me);
            const selected = room._id === activeId;
            const preview = room.lastMessage
              ? `${room.lastMessage.author?.username === me ? "You" : room.lastMessage.author?.username || "Someone"}: ${room.lastMessage.text}`
              : "No messages yet";
            return (
              <li key={room._id}>
                <button
                  type="button"
                  onClick={() => openRoom(room._id)}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left ${
                    selected ? "bg-[#241812]" : "hover:bg-[#171311]"
                  }`}
                >
                  <Avatar name={name} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-[#ead4c8]">{name}</span>
                      <span className="shrink-0 text-[11px] text-[#8b6d5e]">
                        {shortTime(room.lastMessage?.createdAt || room.updatedAt)}
                      </span>
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-[#c9a993]">{preview}</span>
                  </span>
                </button>
              </li>
            );
          })}
          {needle && (
            <>
              <li className="px-4 pb-1 pt-4 text-[11px] uppercase tracking-[0.14em] text-[#9d7666]">People</li>
              {searching && found.people.length === 0 && (
                <li className="px-4 py-2 text-sm text-[#c9a993]">Searching people…</li>
              )}
              {!searching && found.people.length === 0 && (
                <li className="px-4 py-2 text-sm text-[#c9a993]">No one matches that name.</li>
              )}
              {found.people.map((person) => (
                <li key={person.username}>
                  <button
                    type="button"
                    onClick={() => void startDirect(person.username)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-[#171311]"
                  >
                    <Avatar name={person.username} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-[#ead4c8]">{person.username}</span>
                      <span className="block truncate text-xs text-[#c9a993]">Message this person</span>
                    </span>
                  </button>
                </li>
              ))}
              <li className="px-4 pb-1 pt-4 text-[11px] uppercase tracking-[0.14em] text-[#9d7666]">
                Rooms
              </li>
              {searching && otherRooms.length === 0 && (
                <li className="px-4 py-2 text-sm text-[#c9a993]">Searching rooms…</li>
              )}
              {!searching && otherRooms.length === 0 && (
                <li className="px-4 py-2 text-sm text-[#c9a993]">No rooms match that.</li>
              )}
              {otherRooms.map((room) => (
                <li key={room._id}>
                  <button
                    type="button"
                    onClick={() => void openFoundRoom(room)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-[#171311]"
                  >
                    <Avatar name={room.name || "Room"} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-[#ead4c8]">{room.name || "Room"}</span>
                        <span className="shrink-0 text-[11px] text-[#D4C3BC]">{room.joined ? "Open" : "Join"}</span>
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-[#c9a993]">
                        {room.createdBy ? `Started by ${room.createdBy}` : "Open room"}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </>
          )}
          {!needle && visible.length === 0 && (
            <li className="px-4 py-6 text-sm text-[#c9a993]">No chats yet.</li>
          )}
        </ul>
      </section>

      <section className={`${mobileThread ? "flex" : "hidden"} min-w-0 flex-1 flex-col bg-[#0c0908] md:flex`}>
        {active ? (
          <>
            <header className="flex items-center gap-3 border-b border-[#d7b5a0]/15 px-3 py-3 md:px-5">
              <button
                type="button"
                aria-label="Back to chats"
                onClick={() => setMobileThread(false)}
                className="grid h-9 w-9 place-items-center rounded-full text-[#ead4c8] hover:bg-[#241812] md:hidden"
              >
                <ArrowLeft size={18} />
              </button>
              <Avatar name={roomLabel(active, me)} className="h-10 w-10 text-sm" />
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-base font-semibold text-[#ead4c8]">{roomLabel(active, me)}</h2>
                <p className="truncate text-xs text-[#c9a993]">{roomDetail(active)}</p>
              </div>
              {active.kind === "group" && (
                <button
                  type="button"
                  onClick={() => setAdding((open) => !open)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#241812] px-3 py-1.5 text-xs text-[#ead4c8] hover:bg-[#3a241c]"
                >
                  <UserPlus size={14} />
                  Add
                </button>
              )}
            </header>
            {adding && active.kind === "group" && (
              <div className="border-b border-[#d7b5a0]/15 px-4 py-3">
                <PeopleSearch placeholder="Search a person to add" onPick={(username) => void invite(username)} />
              </div>
            )}
            {messages.some((message) => message.pinned) && (
              <div className="border-b border-[#d7b5a0]/15 px-4 py-2">
                {messages
                  .filter((message) => message.pinned)
                  .map((message) => (
                    <p key={message._id} className="truncate text-xs text-[#c9a993]">
                      <span className="text-[#ead4c8]">Pinned</span> · {message.author?.username}: {message.text}
                    </p>
                  ))}
              </div>
            )}
            <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-4 py-5 md:px-8">
              {messages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <Avatar name={roomLabel(active, me)} className="h-16 w-16 text-2xl" />
                  <p className="mt-4 text-lg font-semibold text-[#ead4c8]">{roomLabel(active, me)}</p>
                  <p className="mt-1 max-w-xs text-sm text-[#c9a993]">
                    {active.kind === "general"
                      ? "A shared room for everyone in the archive. Say hello."
                      : "No messages yet. Start the conversation."}
                  </p>
                </div>
              ) : (
                <ul className="mx-auto max-w-2xl space-y-4">
                  {messages.map((message, index) => {
                    const previous = messages[index - 1];
                    const name = message.author?.username || "Archivist";
                    const grouped =
                      previous?.author?.username === name &&
                      new Date(message.createdAt).getTime() - new Date(previous.createdAt).getTime() < 5 * 60 * 1000;
                    return (
                      <li key={message._id} className="flex gap-3">
                        {grouped ? (
                          <span className="w-10 shrink-0" />
                        ) : (
                          <Link href={`/users/${encodeURIComponent(name)}`} className="mt-0.5">
                            <Avatar name={name} className="h-10 w-10 text-sm" />
                          </Link>
                        )}
                        <div className="relative min-w-0">
                          {!grouped && (
                            <div className="flex items-baseline gap-2">
                              <Link
                                href={`/users/${encodeURIComponent(name)}`}
                                className="text-sm font-semibold text-[#ead4c8] hover:underline"
                              >
                                {name}
                              </Link>
                              <span className="text-[11px] text-[#8b6d5e]">{clockTime(message.createdAt)}</span>
                            </div>
                          )}
                          <button
                            type="button"
                            data-message-id={message._id}
                            onClick={(event) => {
                              if (menuId === message._id) {
                                closeMenu();
                                return;
                              }
                              setForwarding(null);
                              setMenuId(message._id);
                              setMenuAnchor(event.currentTarget);
                            }}
                            className="mt-0.5 block w-full rounded-md px-1 py-0.5 text-left hover:bg-[#241812]"
                          >
                            {message.replyTo && (
                              <span className="mb-1 block border-l-2 border-[#8a4930] pl-2 text-xs text-[#c9a993]">
                                {message.replyTo.author?.username || "Archivist"}: {message.replyTo.text}
                              </span>
                            )}
                            {message.forwarded && (
                              <span className="mb-1 block text-[11px] uppercase tracking-[0.12em] text-[#8b6d5e]">
                                Forwarded
                              </span>
                            )}
                            <span className="whitespace-pre-wrap text-[15px] leading-6 text-[#ead4c8]">{message.text}</span>
                            {message.editedAt && <span className="ml-2 text-[11px] text-[#8b6d5e]">edited</span>}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            <form onSubmit={send} className="border-t border-[#d7b5a0]/15 bg-[#120e0c] px-3 py-3 md:px-5">
              {(reply || editing) && (
                <div className="mx-auto mb-2 flex max-w-2xl items-center justify-between gap-3 text-xs text-[#c9a993]">
                  <span className="min-w-0 truncate">
                    {editing ? "Editing your message" : `Reply to ${reply?.author?.username || "Archivist"}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setReply(null);
                      setEditing(null);
                    }}
                    className="text-[#ead4c8]"
                  >
                    Cancel
                  </button>
                </div>
              )}
              {error && <p className="mb-2 text-sm text-[#efb19d]">{error}</p>}
              <div className="mx-auto flex max-w-2xl items-end gap-2 rounded-2xl border border-[#d7b5a0]/25 bg-[#0c0908] px-3 py-1.5">
                <textarea
                  ref={composer}
                  rows={1}
                  value={text}
                  onChange={(event) => {
                    setText(event.target.value);
                    event.target.style.height = "auto";
                    event.target.style.height = `${Math.min(event.target.scrollHeight, 128)}px`;
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      void send();
                    }
                  }}
                  placeholder="Write a message..."
                  aria-label="Write a message"
                  className="max-h-32 min-h-10 flex-1 resize-none bg-transparent py-2 text-[15px] text-[#ead4c8] outline-none placeholder:text-[#72594d]"
                />
                <button
                  type="submit"
                  aria-label="Send"
                  disabled={!text.trim()}
                  className="mb-1 grid h-9 w-9 place-items-center rounded-full bg-[#70402d] text-[#ead4c8] hover:bg-[#8a4930] disabled:opacity-40"
                >
                  <Send size={16} />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center px-6 text-center text-sm text-[#c9a993]">
            Pick a chat, or start a new one.
          </div>
        )}
      </section>

      {openMessage && menuAnchor && (
        <MessageMenu
          anchor={menuAnchor}
          mine={(openMessage.author?.username || "Archivist") === me}
          pinned={Boolean(openMessage.pinned)}
          forwarding={forwarding?._id === openMessage._id}
          rooms={rooms
            .filter((room) => room._id !== activeId)
            .map((room) => ({ id: room._id, label: roomLabel(room, me) }))}
          showBar={showBar}
          onReply={() => {
            setReply(openMessage);
            setEditing(null);
            closeMenu();
            composer.current?.focus();
          }}
          onCopy={() => void copyMessage(openMessage)}
          onForward={() => setForwarding(openMessage)}
          onPin={() => void togglePin(openMessage)}
          onEdit={() => {
            setEditing(openMessage);
            setReply(null);
            setText(openMessage.text);
            closeMenu();
            composer.current?.focus();
          }}
          onDelete={() => void removeMessage(openMessage)}
          onPickRoom={(id) => void forwardTo(id)}
          onClose={closeMenu}
        />
      )}

      {composing && (
        <div className="absolute inset-0 z-20 flex items-end justify-center bg-[#0c0908]/75 p-3 sm:items-center">
          <div className="w-full max-w-md rounded-2xl border border-[#d7b5a0]/20 bg-[#171311] p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#ead4c8]">New chat</h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setComposing(false)}
                className="grid h-8 w-8 place-items-center rounded-full text-[#c9a993] hover:bg-[#241812]"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={makeRoom} className="mt-5">
              <p className="text-xs uppercase tracking-[0.14em] text-[#9d7666]">Your own room</p>
              <input
                value={roomName}
                onChange={(event) => setRoomName(event.target.value)}
                placeholder="Room name"
                aria-label="Room name"
                className="mt-2 w-full rounded-full border border-[#d7b5a0]/25 bg-[#120e0c] px-3 py-2 text-sm outline-none placeholder:text-[#72594d]"
              />
              <div className="mt-2">
                <PeopleSearch
                  placeholder="Search people to add"
                  onPick={(username) =>
                    setPicked((current) => (current.includes(username) ? current : [...current, username]))
                  }
                />
              </div>
              {picked.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {picked.map((username) => (
                    <button
                      key={username}
                      type="button"
                      onClick={() => setPicked((current) => current.filter((name) => name !== username))}
                      className="rounded-full bg-[#241812] px-3 py-1 text-xs text-[#ead4c8]"
                    >
                      {username} ×
                    </button>
                  ))}
                </div>
              )}
              <button type="submit" className="mt-3 rounded-full bg-[#70402d] px-4 py-2 text-sm text-[#ead4c8]">
                Create room
              </button>
            </form>
            {error && <p className="mt-3 text-sm text-[#efb19d]">{error}</p>}
          </div>
        </div>
      )}
    </main>
  );
}

export default function ChatPage() {
  return (
    <RequireAuth>
      <Chat />
    </RequireAuth>
  );
}
