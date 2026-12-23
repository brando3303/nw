import {
    Routes,
    Route,
    useLocation,
    useParams,
    Navigate,
  } from "react-router-dom";
import React, { useState, useEffect } from 'react';
import { Home } from './Home';
import { PlayerPage } from './PlayerPage' 
import { AboutPage } from './AboutPage'
import { TitleBar, Footer, SHOW_ABOUT } from './PageBorders'
import { Analytics } from '@vercel/analytics/react';

export const API_URL = "https://nw-api.vercel.app";

// the distinct class years in a roster, sorted ascending
const rosterYears = (roster) => {
    if (!Array.isArray(roster)) {
        return null;
    }
    return [...new Set(roster.map((p) => p.year).filter(Boolean))].sort();
};

// hook for getting query params
function useQuery() {
    const { search } = useLocation();
  
    return React.useMemo(() => new URLSearchParams(search), [search]);
}

// Defined outside NSFApp so it has a stable function reference across re-renders.
// If defined inside, every NSFApp re-render produces a new component type, causing
// React to unmount/remount Home.
// years is null until the supported years are known.
function HomeRoute({ roster, setRoster, years }) {
    const { year } = useParams();
    const selectedYear = (year || "all").toLowerCase();
    if (years != null && selectedYear !== "all" && !years.includes(selectedYear)) {
        return <Navigate to="/home/all" replace />;
    }
    return <Home setRoster={setRoster} roster={roster} selectedYear={selectedYear} />;
}

// this Component Class contains all global data for the app. we route between paths with react-router-dom.
// the only global data is cached player data for the home page. we don't cache player pages, it doesn't break up flow and 
// adds global data complexity. data is a map from name to player data.
export function NSFApp () {
    const [roster, setRoster] = useState(null);
    const [apiYears, setApiYears] = useState(null);
    const query = useQuery();

    // the api decides which years are shown (NSF_YEARS on the backend). if it can't
    // be reached, fall back to the years present in the roster.
    useEffect(() => {
        fetch(API_URL + '/years')
            .then((res) => res.ok ? res.json() : Promise.reject(res.status))
            .then((years) => Array.isArray(years) && setApiYears(years))
            .catch((err) => console.error("could not load years", err));
    }, []);
    const years = apiYears ?? rosterYears(roster);

    const render = () => {
        return (
            <div className="flex min-h-screen flex-col">
                <Analytics/>
                <TitleBar years={years ?? []}/>
                <Routes>
                    <Route path="/" element={<Navigate to="/home/all" replace />}/>
                    <Route path="/home" element={<Navigate to="/home/all" replace />}/>
                    <Route path="/home/:year" element={<HomeRoute roster={roster} setRoster={setRoster} years={years} />}/>
                    <Route path="/player" element={<PlayerPage id={query.get("id")} roster={roster} />}/>
                    <Route path="/about" element={SHOW_ABOUT ? <AboutPage /> : <Navigate to="/home/all" replace />}/>
                </Routes>
                <Footer/>
            </div>
        )
    }

    return render();
}

export default NSFApp;