import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Topbar from "../components/Topbar";
// import ChatPanel from "../components/ChatPanel"; // Chat feature disabled

export default function MainLayout() {
  const location = useLocation();
  const mainRef = useRef(null);
  const touchStartYRef = useRef(0);
  const isPullingRef = useRef(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const pullThreshold = 72;

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (mainRef.current) {
        mainRef.current.scrollTo({ top: 0, behavior: "auto" });
      }
      window.scrollTo({ top: 0, behavior: "auto" });
    });

    return () => cancelAnimationFrame(frame);
  }, [location.pathname, location.search]);

  const isMobileViewport = () => window.innerWidth < 1024;

  const handleTouchStart = (event) => {
    if (!isMobileViewport() || isRefreshing) return;
    const scrollTop = mainRef.current?.scrollTop ?? 0;
    if (scrollTop > 0) {
      isPullingRef.current = false;
      return;
    }

    touchStartYRef.current = event.touches[0]?.clientY || 0;
    isPullingRef.current = true;
  };

  const handleTouchMove = (event) => {
    if (!isPullingRef.current || isRefreshing) return;

    const scrollTop = mainRef.current?.scrollTop ?? 0;
    if (scrollTop > 0) {
      isPullingRef.current = false;
      setPullDistance(0);
      return;
    }

    const currentY = event.touches[0]?.clientY || 0;
    const delta = currentY - touchStartYRef.current;
    if (delta <= 0) {
      setPullDistance(0);
      return;
    }

    const dampedPull = Math.min(110, delta * 0.45);
    setPullDistance(dampedPull);

    if (event.cancelable) {
      event.preventDefault();
    }
  };

  const handleTouchEnd = () => {
    if (!isPullingRef.current || isRefreshing) return;
    isPullingRef.current = false;

    if (pullDistance >= pullThreshold) {
      setIsRefreshing(true);
      setPullDistance(56);

      let settled = false;
      const finishRefresh = () => {
        if (settled) return;
        settled = true;
        setIsRefreshing(false);
        setPullDistance(0);
      };

      window.dispatchEvent(
        new CustomEvent("app:pull-refresh", {
          detail: {
            path: location.pathname,
            complete: finishRefresh,
          },
        })
      );

      window.setTimeout(finishRefresh, 1400);
      return;
    }

    setPullDistance(0);
  };

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Topbar />
        <main
          ref={mainRef}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
          id="main-content"
          className="app-main thin-scrollbar"
        >
          <div
            className={`pointer-events-none sticky top-0 z-20 flex justify-center transition-opacity duration-150 lg:hidden ${(pullDistance > 0 || isRefreshing) ? "opacity-100" : "opacity-0"}`}
            style={{ height: `${pullDistance}px` }}
          >
            <div className="h-8 rounded-full border border-slate-300 bg-white/95 px-3 text-xs font-medium text-slate-600 shadow dark:border-slate-800 dark:bg-black/95 dark:text-slate-200 flex items-center">
              {isRefreshing ? "Refreshing..." : pullDistance >= pullThreshold ? "Release to refresh" : "Pull to refresh"}
            </div>
          </div>
          <div className="page-container"><Outlet /></div>
        </main>
      </div>

    </div>
  );
}
