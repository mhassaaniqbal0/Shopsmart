import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../lib/api";
import { Bell, Check, Menu, X } from "lucide-react";
import Logo from "./Logo";
import { useState, useEffect, useRef } from "react";
import { notificationService, type Notification } from "../services/notificationService";
import { io } from "socket.io-client";
import toast from "react-hot-toast";

const LINKS = [
  { to: "/", label: "Compare" },
  { to: "/wholesale", label: "Wholesale" },
  { to: "/wishlist", label: "Wishlist" },
  { to: "/voice-of-customer", label: "Community" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user, token, isAuthenticated, logout } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchNotifications = async () => {
      try {
        const data = await notificationService.getNotifications();
        setNotifications(data);
        setUnreadCount(data.filter((n) => !n.read).length);
      } catch (error) {
        console.error("Error fetching notifications:", error);
        setNotifications([]);
        setUnreadCount(0);
      }
    };

    // The host closes long connections and bills open ones, so connect only while the
    // tab is visible and reload the list each time to catch anything missed.
    const socket = io(API_URL, { auth: { token }, transports: ["websocket"], reconnectionAttempts: 5, autoConnect: false });
    const sync = () => {
      if (document.hidden) return void socket.disconnect();
      fetchNotifications();
      socket.connect();
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    socket.on("newNotification", (n: { type: string; senderName: string }) => {
      fetchNotifications();
      toast(`${n.senderName} ${n.type === "like" ? "liked" : "replied to"} your post`);
    });

    return () => {
      document.removeEventListener("visibilitychange", sync);
      socket.disconnect();
    };
  }, [isAuthenticated, token]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id: string) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(notifications.map(n => n._id === id ? { ...n, read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(notifications.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const userName = user?.name || "User";

  const senderName = (n: Notification) =>
    [n.sender?.firstName, n.sender?.lastName].filter(Boolean).join(" ") || n.sender?.name || "Someone";

  return (
    <nav className="bg-white border-b border-line sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center h-16 gap-4 md:gap-8">
          <Logo />
          <div className="hidden md:flex items-center gap-6 text-sm">
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) => `transition-colors duration-150 ${isActive ? "font-medium text-ink" : "text-ink-2 hover:text-ink"}`}
              >
                {l.label}
              </NavLink>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-2">
            {isAuthenticated ? (
              <>
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
                    aria-expanded={showNotifications}
                    className="icon-btn relative"
                  >
                    <Bell className="h-[18px] w-[18px]" strokeWidth={1.5} />
                    {unreadCount > 0 && <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-bad" />}
                  </button>

                  {showNotifications && (
                    <div className="panel absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.12)] z-50">
                      <div className="flex items-center justify-between h-12 px-4 border-b border-line">
                        <h2 className="font-sans text-sm font-medium">Notifications</h2>
                        {unreadCount > 0 && (
                          <button onClick={handleMarkAllAsRead} className="link text-sm">Mark all read</button>
                        )}
                      </div>
                      <ul className="max-h-96 overflow-y-auto divide-y divide-line">
                        {notifications.map((n) => (
                          <li key={n._id} className={`flex items-start gap-3 p-4 ${n.read ? "" : "bg-page"}`}>
                            <div className="min-w-0 flex-1 text-sm">
                              <p>
                                <span className="font-medium">{senderName(n)}</span>
                                {n.type === "like" ? " liked your post" : " replied to your post"}
                              </p>
                              {n.commentId?.text && <p className="mt-1 text-ink-2 line-clamp-1">{n.commentId.text}</p>}
                              <p className="mt-1 text-xs text-ink-3">
                                {new Date(n.createdAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
                              </p>
                            </div>
                            {!n.read && (
                              <button onClick={() => handleMarkAsRead(n._id)} aria-label="Mark as read" className="icon-btn -m-2">
                                <Check className="h-4 w-4" strokeWidth={1.5} />
                              </button>
                            )}
                          </li>
                        ))}
                        {notifications.length === 0 && (
                          <li className="p-6 text-center text-sm text-ink-2">Likes and replies to your posts show up here</li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>
                <Link to="/account" className="hidden sm:block max-w-40 truncate px-2 text-sm text-ink-2 hover:text-ink">{userName}</Link>
                <button onClick={handleLogout} className="btn-quiet h-9">Log out</button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn h-9 text-ink-2 hover:text-ink">Log in</Link>
                <Link to="/register" className="btn-primary h-9 hidden sm:inline-flex">Create account</Link>
              </>
            )}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Menu"
              aria-expanded={menuOpen}
              className="icon-btn md:hidden -mr-2"
            >
              {menuOpen ? <X className="h-[18px] w-[18px]" strokeWidth={1.5} /> : <Menu className="h-[18px] w-[18px]" strokeWidth={1.5} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="md:hidden pb-3">
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) => `flex items-center h-11 ${isActive ? "font-medium" : "text-ink-2"}`}
              >
                {l.label}
              </NavLink>
            ))}
            <Link to={isAuthenticated ? "/account" : "/register"} onClick={() => setMenuOpen(false)} className="sm:hidden flex items-center h-11 text-ink-2">
              {isAuthenticated ? "Account" : "Create account"}
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
