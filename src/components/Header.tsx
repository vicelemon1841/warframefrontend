"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useRef, useEffect } from "react";

const NAV_ITEMS = [
  { href: "/warframes", label: "워프레임" },
  {
    label: "무기",
    children: [
      { href: "/weapons/primary", label: "주무기" },
      { href: "/weapons/secondary", label: "보조무기" },
      { href: "/weapons/melee", label: "근접무기" },
    ],
  },
  { href: "/companions", label: "동반자" },
  { href: "/enemies", label: "몹" },
] as const;

const navItemClass =
  "inline-flex h-9 items-center justify-center rounded-md px-4 text-sm font-medium leading-none transition-colors";

function NavLink({
  href,
  label,
  isActive,
}: {
  href: string;
  label: string;
  isActive: boolean;
}) {
  return (
    <Link
      href={href}
      className={`${navItemClass} ${
        isActive
          ? "bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-200"
          : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
      }`}
      aria-current={isActive ? "page" : undefined}
    >
      {label}
    </Link>
  );
}

export default function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [weaponsExpanded, setWeaponsExpanded] = useState(false);
  const [desktopWeaponsOpen, setDesktopWeaponsOpen] = useState(false);
  const desktopDropdownRef = useRef<HTMLDivElement>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isWeaponsActive =
    pathname.startsWith("/weapons/primary") ||
    pathname.startsWith("/weapons/secondary") ||
    pathname.startsWith("/weapons/melee");

  const closeMobile = () => {
    setMobileOpen(false);
    setWeaponsExpanded(false);
  };

  const scheduleClose = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setDesktopWeaponsOpen(false);
      closeTimeoutRef.current = null;
    }, 150);
  };

  const cancelClose = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        desktopDropdownRef.current &&
        !desktopDropdownRef.current.contains(event.target as Node)
      ) {
        setDesktopWeaponsOpen(false);
      }
    }
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-200 bg-white/95 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
          aria-label="WarframeStudy 홈"
        >
          WarframeStudy
        </Link>

        {/* 데스크톱 네비 */}
        <nav
          className="hidden md:flex md:items-center md:gap-1"
          aria-label="메인 메뉴"
        >
          {NAV_ITEMS.map((item) =>
            "href" in item ? (
              <NavLink
                key={item.href}
                href={item.href}
                label={item.label}
                isActive={pathname === item.href}
              />
            ) : (
              <div
                key={item.label}
                ref={desktopDropdownRef}
                className={`relative flex h-9 items-start ${
                  desktopWeaponsOpen ? "pb-24" : ""
                }`}
                onMouseEnter={() => {
                  cancelClose();
                  setDesktopWeaponsOpen(true);
                }}
                onMouseLeave={scheduleClose}
              >
                <button
                  type="button"
                  className={`${navItemClass} gap-1.5 ${
                    isWeaponsActive
                      ? "bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-200"
                      : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  }`}
                  aria-expanded={desktopWeaponsOpen}
                  aria-haspopup="true"
                  aria-label="무기 하위 메뉴"
                >
                  <span className="leading-none">{item.label}</span>
                  <span
                    className={`inline-flex items-center text-[0.65em] leading-none transition-transform ${
                      desktopWeaponsOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden
                  >
                    ▼
                  </span>
                </button>
                {desktopWeaponsOpen && (
                  <div
                    className="absolute left-0 top-full pt-1 min-w-[140px] rounded-lg border border-zinc-200 bg-white py-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
                    role="menu"
                  >
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        role="menuitem"
                        className={`block px-4 py-2 text-sm transition-colors first:rounded-t-md last:rounded-b-md ${
                          pathname === child.href
                            ? "bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-200"
                            : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        }`}
                        onClick={() => setDesktopWeaponsOpen(false)}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )
          )}
        </nav>

        {/* 모바일 메뉴 버튼 */}
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800 md:hidden"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "메뉴 닫기" : "메뉴 열기"}
        >
          <span className="sr-only">{mobileOpen ? "닫기" : "열기"}</span>
          {mobileOpen ? (
            <span className="text-xl" aria-hidden>✕</span>
          ) : (
            <span className="text-xl" aria-hidden>☰</span>
          )}
        </button>
      </div>

      {/* 모바일 드로어 */}
      {mobileOpen && (
        <div
          className="border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 md:hidden"
          role="dialog"
          aria-label="메뉴"
        >
          <nav className="flex flex-col gap-1 px-4 py-3" aria-label="메인 메뉴">
            {NAV_ITEMS.map((item) =>
              "href" in item ? (
                <NavLink
                  key={item.href}
                  href={item.href}
                  label={item.label}
                  isActive={pathname === item.href}
                />
              ) : (
                <div key={item.label}>
                  <button
                    type="button"
                    className={`flex w-full items-center justify-between rounded-md px-4 py-2 text-left text-sm font-medium transition-colors ${
                      isWeaponsActive
                        ? "bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-200"
                        : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    }`}
                    onClick={() =>
                      setWeaponsExpanded((prev) => !prev)
                    }
                    aria-expanded={weaponsExpanded}
                    aria-controls="weapons-submenu"
                  >
                    {item.label}
                    <span
                      className={`transition-transform ${
                        weaponsExpanded ? "rotate-180" : ""
                      }`}
                      aria-hidden
                    >
                      ▼
                    </span>
                  </button>
                  <div
                    id="weapons-submenu"
                    className={`overflow-hidden pl-4 ${
                      weaponsExpanded ? "max-h-40" : "max-h-0"
                    } transition-all duration-200`}
                  >
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={`block rounded-md px-4 py-2 text-sm ${
                          pathname === child.href
                            ? "bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-200"
                            : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                        }`}
                        onClick={closeMobile}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
