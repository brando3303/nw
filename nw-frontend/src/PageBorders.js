import React from 'react';
import { Link, NavLink, useLocation } from "react-router-dom";

// the about page is hidden until Nate's bio is ready. set to true to bring back its link and route.
export const SHOW_ABOUT = false;

export const EMAIL = "nfleland@gmail.com";
export const LINKEDIN = "https://www.linkedin.com/in/nate-leland-3b255b346/";

// the open page is underlined along the bottom edge of the header
const NavItem = ({ to, children }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex h-12 shrink-0 items-center border-b-4 px-2 pt-1 font-semibold tabular-nums no-underline md:h-auto md:px-3 sm:text-lg ${isActive
        ? "border-bar text-white"
        : "border-transparent text-white/70 hover:text-white"
      }`
    }
  >
    {children}
  </NavLink>
);

export const TitleBar = ({ years = [] }) => {
  // switching class keeps the board's filters
  const { pathname, search } = useLocation();
  const boardSearch = pathname.startsWith("/home") ? search : "";

  return (
    <header className="on-bar border-b border-line bg-black text-white">
      <div className="mx-auto flex w-full max-w-5xl flex-col px-4 md:flex-row md:justify-between">
        <Link to="/home/all" className="flex w-fit items-center gap-3 pt-2 text-white no-underline sm:gap-4 md:py-2">
          <img src="/logo-header.jpg" alt="" width="628" height="480" className="header-logo -ml-1.5 h-[4.5rem] w-auto sm:h-20" />
          <span className="display whitespace-nowrap text-2xl leading-none">Next Star Football</span>
        </Link>
        <nav aria-label="Main" className="-mx-2 flex justify-between md:mx-0 md:justify-end md:gap-2">
          {["all", ...[...years].reverse()].map((year) => (
            <NavItem key={year} to={{ pathname: `/home/${year}`, search: boardSearch }}>
              {year === "all" ? "All" : year}
            </NavItem>
          ))}
          {SHOW_ABOUT && <NavItem to="/about">About</NavItem>}
        </nav>
      </div>
    </header>
  );
};

export const Footer = () => (
  <footer className="border-t border-line text-sm text-muted">
    <div className="mx-auto flex w-full max-w-5xl flex-wrap justify-between gap-x-6 gap-y-2 px-4 py-5">
      <p>College football scouting reports by Nate Leland</p>
      <p className="flex gap-5">
        <a className="underline underline-offset-4 hover:text-ink" href={`mailto:${EMAIL}`}>{EMAIL}</a>
        <a className="underline underline-offset-4 hover:text-ink" href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn</a>
      </p>
    </div>
  </footer>
);
