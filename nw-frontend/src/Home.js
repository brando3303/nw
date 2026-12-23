import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { API_URL } from './NSF';
import PlayerRow from './PlayerRow';

const POSITION_ORDER = ["QB", "RB", "WR", "TE", "OT", "IOL", "EDGE", "IDL", "LB", "CB", "S"];

const positionRank = (position) => {
  const index = POSITION_ORDER.indexOf(position);
  return index === -1 ? POSITION_ORDER.length : index;
};

const byName = (a, b) => (a.name || "").localeCompare(b.name || "", undefined, { sensitivity: "base" });
export const byScore = (a, b) => (b.score ?? -1) - (a.score ?? -1) || byName(a, b);

// the scouting board: every player in the selected class, best score first. retrieves the roster from
// the server api and hands it to the parent through setRoster, so it is only loaded once.
// the position, search and sort are kept in the url, so they survive opening a player and going back.
export function Home({ roster, setRoster, selectedYear = "all" }) {
  const [failed, setFailed] = useState(false);
  const [params, setParams] = useSearchParams();
  const position = params.get("pos") || "";
  const search = params.get("q") || "";
  const sort = params.get("sort") === "name" ? "name" : "score";

  const loadRoster = useCallback(() => {
    setFailed(false);
    fetch(API_URL + '/playerRoster')
      .then((res) => res.ok ? res.json() : Promise.reject(new Error(`bad status code ${res.status}`)))
      .then((data) => Array.isArray(data) ? setRoster(data) : Promise.reject(new Error("roster is not a list")))
      .catch((err) => {
        console.error("error fetching roster", err);
        setFailed(true);
      });
  }, [setRoster]);

  useEffect(() => {
    document.title = "Next Star Football";
  }, []);

  useEffect(() => {
    if (roster == null) {
      loadRoster();
    }
  }, [roster, loadRoster]);

  const setParam = (key, value) => {
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
      return next;
    }, { replace: true });
  };

  if (failed) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-16 text-center">
        <p>The player list couldn't be loaded.</p>
        <button onClick={loadRoster} className="mt-4 rounded bg-ink px-4 py-2 text-sm font-semibold text-page">
          Try again
        </button>
      </main>
    );
  }

  if (roster == null) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6" aria-busy="true">
        <p className="sr-only">Loading players</p>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="my-2 h-[76px] bg-surface motion-safe:animate-pulse" />
        ))}
      </main>
    );
  }

  const inYear = selectedYear === "all" ? roster : roster.filter((p) => p.year === selectedYear);
  const positions = [...new Set(inYear.map((p) => p.position))]
    .filter(Boolean)
    .sort((a, b) => positionRank(a) - positionRank(b));
  const needle = search.trim().toLowerCase();
  const visible = inYear
    .filter((p) => !position || p.position === position)
    // the preview opens with the player's name, position and school
    .filter((p) => !needle || `${p.name} ${(p.playerpage_prev || "").split("</p>")[0]}`.toLowerCase().includes(needle))
    .sort(sort === "name" ? byName : byScore);
  const years = [...new Set(visible.map((p) => p.year))].sort().reverse();

  const chip = (value, label) => {
    const active = position === value;
    return (
      <button
        key={label}
        onClick={() => setParam("pos", value)}
        aria-pressed={active}
        className={`h-10 shrink-0 px-3 font-semibold ${active ? "bg-ink text-page" : "text-muted hover:bg-surface hover:text-ink"}`}
      >
        {label}
      </button>
    );
  };

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-12">
      <div className="sticky top-0 z-10 -mx-4 flex flex-col gap-2 bg-page px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Position" className="no-scrollbar -mx-4 flex gap-0.5 overflow-x-auto px-4 py-0.5 lg:mx-0 lg:px-0.5">
          {chip("", "All")}
          {/* keep a position chosen in another class visible, so it can be cleared */}
          {(position && !positions.includes(position) ? [...positions, position] : positions).map((p) => chip(p, p))}
        </div>
        <div className="flex gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setParam("q", e.target.value)}
            placeholder="Player or school"
            aria-label="Search by player or school"
            className="h-10 min-w-0 flex-1 border border-muted bg-page px-3 text-base placeholder:text-muted lg:w-44"
          />
          <select
            value={sort}
            onChange={(e) => setParam("sort", e.target.value === "name" ? "name" : "")}
            aria-label="Sort players"
            className="h-10 border border-muted bg-page px-2 text-base"
          >
            <option value="score">Top score</option>
            <option value="name">Name A–Z</option>
          </select>
        </div>
      </div>

      {years.map((year) => {
        const players = visible.filter((p) => p.year === year);
        return (
          <section key={year} className="mb-14">
            <h2 className="flex items-baseline justify-between gap-4 border-b-4 border-ink pb-2 pt-5">
              <span className="display text-3xl leading-none sm:text-4xl">{year} draft class</span>
              <span className="text-muted">{players.length} {players.length === 1 ? "player" : "players"}</span>
            </h2>
            <ul>
              {players.map((player) => <PlayerRow key={player.id} player={player} />)}
            </ul>
          </section>
        );
      })}

      {visible.length === 0 && (
        <div className="py-16 text-center text-muted">
          <p>No players match.</p>
          {(position || search) && (
            <button onClick={() => setParams({}, { replace: true })} className="mt-3 font-semibold text-accent underline underline-offset-4">
              Clear filters
            </button>
          )}
        </div>
      )}
    </main>
  );
}
