import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../lib/AuthContext.js";
import { api } from "../../lib/api.js";
import { getRefreshToken } from "../../lib/auth.js";

export function Nav() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  async function handleLogout() {
    setOpen(false);
    const token = getRefreshToken();
    if (token) {
      try { await api.auth.logout(token); } catch { /* swallow */ }
    }
    logout();
    navigate("/login");
  }

  const initial = (user?.name ?? user?.email ?? "U").charAt(0).toUpperCase();

  return (
    <nav className="fixed top-0 left-0 right-0 h-[60px] bg-card border-b border-border px-6 flex items-center justify-between z-10">
      <span className="font-semibold text-lg cursor-pointer" onClick={() => navigate("/dashboard")}>TechRound AI</span>
      <div className="relative" ref={menuRef}>
        <div
          className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-[13px] font-semibold cursor-pointer"
          onClick={() => setOpen(!open)}
        >
          {initial}
        </div>
        {open && (
          <div className="absolute top-11 right-0 bg-card border border-border rounded-lg min-w-[160px] overflow-hidden shadow-lg">
            <a onClick={() => { setOpen(false); navigate("/profile"); }} className="block px-4 py-3 text-sm text-gray-300 hover:bg-border hover:text-white cursor-pointer">Profile</a>
            <a onClick={() => { setOpen(false); navigate("/settings"); }} className="block px-4 py-3 text-sm text-gray-300 hover:bg-border hover:text-white cursor-pointer">Settings</a>
            <a onClick={handleLogout} className="block px-4 py-3 text-sm text-danger hover:bg-red-950 cursor-pointer">Logout</a>
          </div>
        )}
      </div>
    </nav>
  );
}
