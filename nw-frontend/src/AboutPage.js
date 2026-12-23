import React, { useEffect } from 'react';
import { EMAIL, LINKEDIN } from './PageBorders';

// Nate's own introduction, one string per paragraph. shown under the opening line.
const BIO = [];

const REPORT_PARTS = [
    ["Grade", "A single score out of 100. Players are ranked by it within their draft class."],
    ["Summary", "The player in a few sentences."],
    ["General notes", "Recruiting background, awards, injuries and transfers."],
    ["Pros and cons", "What the player does well, and what could hold them back at the next level."],
    ["Overall", "Nate's final take on the player."],
];

const heading = "display mb-4 border-b-4 border-ink pb-2 text-2xl leading-none";
const link = "font-semibold underline underline-offset-4 hover:text-accent";

export function AboutPage() {
    useEffect(() => {
        window.scrollTo(0, 0);
        document.title = "About | Next Star Football";
    }, []);

    return (
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-14 pt-10 leading-relaxed">
            <h1 className="display text-4xl leading-none sm:text-6xl">Nate Leland</h1>
            <div className="mt-5 max-w-[62ch] space-y-4 text-lg sm:text-xl">
                <p>
                    Nate writes the scouting reports on Next Star Football, covering college players
                    ahead of the NFL draft.
                </p>
                {BIO.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
            </div>

            <div className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-[2fr_1fr]">
                <section>
                    <h2 className={heading}>What's in a report</h2>
                    <dl className="divide-y divide-line">
                        {REPORT_PARTS.map(([name, description]) => (
                            <div key={name} className="py-3 first:pt-0 sm:grid sm:grid-cols-[10rem_1fr] sm:gap-4">
                                <dt className="font-bold">{name}</dt>
                                <dd>{description}</dd>
                            </div>
                        ))}
                    </dl>
                </section>
                <section>
                    <h2 className={heading}>Contact</h2>
                    <p><a className={link} href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
                    <p className="mt-2"><a className={link} href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn</a></p>
                </section>
            </div>
        </main>
    );
}
