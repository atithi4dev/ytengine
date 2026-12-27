import Sidebar from "./Sidebar";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { FiLogOut, FiMoon, FiPlus, FiSearch, FiSun } from "react-icons/fi";
import { logoutUser } from "../api/auth.api";
import { useAuthStore } from "../stores/authStore";
import { useThemeStore } from "../stores/themeStore";
import { useUIStore } from "../stores/uiStore";
import UserAvatar from "./UserAvatar";

export default function Topbar() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, setUser } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const { isLoadingMore, loadingProgress } = useUIStore();
  const [logoutError, setLogoutError] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const query = searchParams.get("q") || "";
  const [search, setSearch] = useState(query);

  useEffect(() => {
    setSearch(query);
  }, [query]);

  const handleSearch = (event) => {
    event.preventDefault();
    const term = search.trim();
    navigate(term ? `/?q=${encodeURIComponent(term)}` : "/");
  };

  const handleLogout = async () => {
    setLogoutError(false);
    setIsLoggingOut(true);
    try {
      await logoutUser();
      setUser(null);
      navigate("/login");
    } catch {
      setLogoutError(true);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="topbar">
      {isLoadingMore && <div className="topbar-progress" style={{ width: `${loadingProgress}%` }} />}
      <Link to="/" className="brand" aria-label="Amplify home">
        <img src="/logo.png" alt="" />
        <span>Amplify</span>
      </Link>

      <Sidebar />
      <form className="search-form" role="search" onSubmit={handleSearch}>
        <FiSearch aria-hidden="true" />
        <input aria-label="Search videos" type="search" value={search}
          onChange={(event) => setSearch(event.target.value)} placeholder="Search videos" />
      </form>

      <div className="topbar-actions">
        <Link to="/upload" className="primary-button topbar-upload"><FiPlus /> Upload</Link>
        <button type="button" className="icon-button" onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
          {theme === "dark" ? <FiSun /> : <FiMoon />}
        </button>
        <Link to="/profile" className="profile-button" aria-label="My profile">
          <UserAvatar src={user?.avatar} name={user?.fullName || user?.userName} size="sm" />
        </Link>
        <button type="button" className="icon-button" onClick={handleLogout} disabled={isLoggingOut} aria-label="Sign out">
          <FiLogOut />
        </button>
      </div>
      {logoutError && <p role="alert" className="topbar-error">Couldn’t sign out. Try again.</p>}
    </header>
  );
}
