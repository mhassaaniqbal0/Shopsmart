import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../lib/api";
import { Heart, Bell, MessageSquare, ThumbsUp, Check } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { notificationService, type Notification } from "../services/notificationService";
import { io } from "socket.io-client";
import toast from "react-hot-toast";

export default function Navbar() {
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

    fetchNotifications();

    const socket = io(API_URL, { auth: { token }, reconnectionAttempts: 5 });
    socket.on("newNotification", (n: { type: string; senderName: string }) => {
      fetchNotifications();
      toast(`${n.senderName} ${n.type === "like" ? "liked" : "replied to"} your post`);
    });

    return () => {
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

  return (
    <nav className="bg-white/90 backdrop-blur border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center shadow-sm">
              <span className="text-white font-extrabold text-xl tracking-tight">S</span>
            </div>
            <span className="text-xl font-extrabold text-slate-900 tracking-tight">ShopSmart</span>
          </Link>
          
          <div className="flex items-center space-x-8">
            <div className="hidden md:flex items-center space-x-6">
              <Link to="/" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors">Home</Link>
              <Link to="/voice-of-customer" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors">
                Community
              </Link>
              <Link to="/wishlist" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors flex items-center space-x-1">
                <Heart className="w-4 h-4" />
                <span>Wishlist</span>
              </Link>
            </div>

            <div className="flex items-center space-x-6">
              {isAuthenticated ? (
                <div className="flex items-center space-x-4">
                  {/* Notifications Dropdown */}
                  <div className="relative" ref={dropdownRef}>
                    <button
                      onClick={() => setShowNotifications(!showNotifications)}
                      aria-label="Notifications"
                      className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-all relative"
                    >
                      <Bell className="w-6 h-6" />
                      {unreadCount > 0 && (
                        <span className="absolute top-0 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white border-2 border-white">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                      )}
                    </button>

                    {showNotifications && (
                      <div className="absolute right-0 mt-3 w-80 max-w-[calc(100vw-2rem)] bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-50">
                        <div className="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                          <h3 className="font-bold text-gray-800">Notifications</h3>
                          {unreadCount > 0 && (
                            <button 
                              onClick={handleMarkAllAsRead}
                              className="text-xs text-primary-600 hover:underline font-medium"
                            >
                              Mark all as read
                            </button>
                          )}
                        </div>
                        <div className="max-h-96 overflow-y-auto">
                          {notifications.length > 0 ? (
                            notifications.map((notification) => (
                              <div 
                                key={notification._id}
                                className={`p-4 border-b border-gray-50 hover:bg-gray-50 transition-colors flex items-start space-x-3 ${!notification.read ? 'bg-blue-50/30' : ''}`}
                              >
                                <div className={`mt-1 p-2 rounded-full ${notification.type === 'like' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                                  {notification.type === 'like' ? <ThumbsUp className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
                                </div>
                                <div className="flex-grow">
                                  {(() => {
                                    const first = notification.sender?.firstName ?? "";
                                    const last = notification.sender?.lastName ?? "";
                                    const fullName = `${first} ${last}`.trim();
                                    const senderLabel =
                                      fullName ||
                                      notification.sender?.name ||
                                                                      "Someone";

                                    return (
                                  <p className="text-sm text-gray-800">
                                    <span className="font-bold">{senderLabel}</span>
                                    {notification.type === 'like' ? ' liked your post' : ' commented on your post'}
                                  </p>
                                    );
                                  })()}
                                  <p className="text-xs text-gray-500 mt-1 line-clamp-1 italic">
                                    "{notification.commentId?.text}"
                                  </p>
                                  <p className="text-[10px] text-gray-400 mt-2">
                                    {new Date(notification.createdAt).toLocaleString()}
                                  </p>
                                </div>
                                {!notification.read && (
                                  <button 
                                    onClick={() => handleMarkAsRead(notification._id)}
                                    className="p-1 text-gray-400 hover:text-primary-600"
                                    title="Mark as read"
                                  >
                                    <Check className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            ))
                          ) : (
                            <div className="p-8 text-center text-gray-500">
                              <Bell className="w-8 h-8 mx-auto mb-2 opacity-20" />
                              <p>No notifications yet</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="hidden sm:flex items-center space-x-2">
                    <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold text-sm">
                        {userName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span className="text-sm font-medium text-gray-700">
                      {userName}
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-primary-600 transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="md:hidden flex gap-6 pb-3 text-sm font-semibold text-slate-600">
          <Link to="/">Home</Link>
          <Link to="/voice-of-customer">Community</Link>
          <Link to="/wishlist">Wishlist</Link>
        </div>
      </div>
    </nav>
  );
}
