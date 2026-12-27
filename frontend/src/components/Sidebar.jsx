import { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { FiMenu, FiX } from "react-icons/fi";

const links = [
  ["/", "Discover"], ["/live", "Live"], ["/playlists", "Playlists"],
  ["/watch-history", "History"], ["/dashboard", "Creator studio"],
  ["/upload", "Upload video"], ["/profile", "My profile"],
  ["/channel/me", "My channel"], ["/dynamic", "Activity"], ["/ranking", "Rankings"],
];

export default function Sidebar() {
  const menu = useRef(null);
  const location = useLocation();

  useEffect(() => {
    menu.current.close();
  }, [location]);

  const navigation = links.map(([to, label]) => (
    <NavLink key={to} to={to} onClick={() => menu.current.close()}>{label}</NavLink>
  ));

  return (
    <>
      <nav className="main-links" aria-label="Main navigation">{navigation.slice(0, 5)}</nav>
      <button className="icon-button menu-button" aria-label="Open navigation" onClick={() => menu.current.showModal()}>
        <FiMenu />
      </button>
      <dialog ref={menu} className="navigation-menu" aria-label="Navigation"
        onClick={(event) => { if (event.target === menu.current) menu.current.close(); }}>
        <div>
          <button className="icon-button ml-auto" aria-label="Close navigation" onClick={() => menu.current.close()}><FiX /></button>
          <nav>{navigation}</nav>
        </div>
      </dialog>
    </>
  );
}
