import React, { useState, useEffect, useLayoutEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { API_URL } from './NSF';
import { byScore } from './Home';
import { parseReport } from './report';

// reports already requested this visit, by player id, so moving between players doesn't wait on the api
const reports = new Map();

const loadReport = (id) => {
    const key = String(id);
    if (!reports.has(key)) {
        const request = fetch(API_URL + '/player?id=' + encodeURIComponent(key))
            .then((res) => res.ok ? res.json() : Promise.reject(new Error(`bad status code ${res.status}`)))
            .then((players) => Array.isArray(players) && players.length > 0
                ? players[0]
                : Promise.reject(new Error("player not found")));
        // forget failures, so the next visit tries again
        request.catch(() => reports.delete(key));
        reports.set(key, request);
    }
    return reports.get(key);
};

// how long the loading page shows at the least. an already loaded report would otherwise
// replace it within a frame or two, which reads as a flicker.
const MIN_LOADING_MS = 300;

const formatDate = (raw) => {
    const date = new Date(raw);
    return Number.isNaN(date.getTime())
        ? null
        : date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
};

function Blocks({ blocks }) {
    return blocks.map((block, i) => block.items ? (
        <ul key={i} className="list-disc space-y-2 pl-5 marker:text-muted">
            {block.items.map((item, j) => <li key={j}>{item}</li>)}
        </ul>
    ) : (
        <p key={i} className="mb-3 last:mb-0">{block.text}</p>
    ));
}

function Section({ section, className = "" }) {
    return (
        <section className={className}>
            {section.title && <h2 className="display mb-4 border-b-4 border-ink pb-2 text-2xl leading-none">{section.title}</h2>}
            <Blocks blocks={section.blocks} />
        </section>
    );
}

// the players ranked just above and below this one in their class. the links replace the current
// history entry, so going back always returns to the board.
function Neighbors({ player, roster }) {
    const location = useLocation();
    const ranked = (roster || []).filter((p) => p.year === player.year).sort(byScore);
    const index = ranked.findIndex((p) => p.id === player.id);
    const previous = ranked[index - 1];
    const next = index === -1 ? undefined : ranked[index + 1];

    // have both reports ready before they're asked for
    useEffect(() => {
        [next?.id, previous?.id].filter((id) => id != null).forEach((id) => loadReport(id).catch(() => {}));
    }, [next?.id, previous?.id]);

    if (index === -1) {
        return null;
    }
    const link = (other, label, className) => other && (
        <Link to={`/player?id=${other.id}`} replace state={location.state} className={`group block py-5 no-underline ${className}`}>
            <span className="block text-sm text-muted">{label}</span>
            <span className="block text-xl font-bold leading-tight underline-offset-4 group-hover:underline sm:text-2xl">{other.name}</span>
            <span className="text-muted">{other.position}, {other.score ?? "no score"}</span>
        </Link>
    );
    return (
        <nav aria-label={`${player.year} draft class`} className="mt-12 grid grid-cols-2 gap-x-6 border-t-4 border-ink">
            {link(previous, "Previous", "col-start-1")}
            {link(next, "Next", "col-start-2 text-right")}
        </nav>
    );
}

// placeholder blocks laid out like a report, so the page keeps its shape when the report fades in
function LoadingReport() {
    const bar = (className) => <div className={`bg-surface ${className}`} />;
    return (
        <div aria-busy="true" className="fade-in min-h-screen">
            <p className="sr-only">Loading report</p>
            <div className="flex items-center gap-5 sm:gap-8">
                {bar("h-20 w-16 sm:h-28 sm:w-28")}
                <div className="flex-1 space-y-3">
                    {bar("h-9 w-3/4 sm:h-14 sm:w-1/2")}
                    {bar("h-5 w-1/2 sm:w-1/3")}
                </div>
            </div>
            {bar("mt-6 h-12 w-full max-w-md")}
            <div className="mt-14 max-w-[62ch] space-y-3">
                {bar("h-5 w-full")}
                {bar("h-5 w-full")}
                {bar("h-5 w-full")}
                {bar("h-5 w-2/3")}
            </div>
        </div>
    );
}

// a player's full scouting report. requires the id of the player. the roster is null when
// the page was opened directly, and then the previous and next links are left out.
export function PlayerPage({ id, roster }) {
    const [player, setPlayer] = useState(null);
    const [failed, setFailed] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    // a layout effect, so the previous player's report is never painted under the new address
    useLayoutEffect(() => {
        let current = true;
        window.scrollTo(0, 0);
        setPlayer(null);
        setFailed(false);
        const minimumWait = new Promise((resolve) => setTimeout(resolve, MIN_LOADING_MS));
        Promise.all([loadReport(id), minimumWait])
            .then(([loaded]) => {
                if (current) {
                    setPlayer(loaded);
                    document.title = `${loaded.name} | Next Star Football`;
                }
            })
            .catch((err) => {
                console.error("error fetching player", err);
                if (current) {
                    setFailed(true);
                }
            });
        return () => { current = false; };
    }, [id]);

    // going back in history keeps the board's filters and scroll position
    const backToBoard = () => location.state?.fromBoard ? navigate(-1) : navigate("/home/all");

    const renderReport = () => {
        const { school, facts, sections } = parseReport(player.playerpage);
        const updated = formatDate(player.date_edited);

        return (
            <article className="fade-in">
                <header className="flex items-center gap-5 sm:gap-8">
                    <p className="shrink-0">
                        <span className="display block text-6xl leading-none tabular-nums sm:text-8xl">{player.score ?? '–'}</span>
                        <span className="mt-1 block text-sm text-muted">out of 100</span>
                    </p>
                    <div className="min-w-0 border-l border-line pl-5 sm:pl-8">
                        <h1 className="display text-balance text-4xl leading-none sm:text-6xl">{player.name}</h1>
                        <p className="mt-3 text-muted sm:text-xl">
                            {[player.position, school, player.year && `${player.year} draft class`].filter(Boolean).join(", ")}
                        </p>
                    </div>
                </header>

                {facts.length > 0 && (
                    <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3 border-b border-line pb-5">
                        {facts.map(({ label, value }) => (
                            <div key={label}>
                                <dt className="text-sm text-muted">{label}</dt>
                                <dd className="text-xl font-bold tabular-nums">{value}</dd>
                            </div>
                        ))}
                    </dl>
                )}

                <div className="mt-8 grid gap-x-12 gap-y-10 leading-relaxed md:grid-cols-2">
                    {sections.map((section, i) => {
                        if (section.title === "In a few sentences") {
                            return (
                                <div key={i} className="max-w-[62ch] text-lg sm:text-xl leading-relaxed md:col-span-2">
                                    <Blocks blocks={section.blocks} />
                                </div>
                            );
                        }
                        const sideBySide = section.title === "Pros" || section.title === "Cons";
                        return <Section key={i} section={section} className={sideBySide ? "" : "md:col-span-2 [&>p]:max-w-[68ch]"} />;
                    })}
                </div>

                {updated && <p className="mt-8 text-sm text-muted">Report updated {updated}</p>}
                <Neighbors player={player} roster={roster} />
            </article>
        );
    };

    return (
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-12">
            <button onClick={backToBoard} className="my-4 -ml-3 h-10 px-3 font-semibold text-muted hover:bg-surface hover:text-ink">
                ← All players
            </button>
            {failed && <p className="py-16 text-center">This report couldn't be loaded.</p>}
            {!failed && player === null && <LoadingReport />}
            {player !== null && renderReport()}
        </main>
    );
}
