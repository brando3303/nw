import React, { useEffect } from 'react';
import { EMAIL, LINKEDIN } from './PageBorders';

// one string per paragraph
const BIO = [
    "Nate Leland is a University of Washington graduate assistant who works for the internal NIL team, Dawgs Unleashed. An aspiring NFL scout, Nate created Next Star Football to share his NFL Draft film evaluations.",
    "In his current role, Nate is responsible for establishing connections between Husky student athletes and external brands. Nate graduated in the spring of 2026 from UW’s Foster School of Business with a B.A. in Finance, earning cum laude honors.",
    "Through Next Star Football, Nate publishes scouting reports of NFL draft prospects using a 100-point prospect grading scale.",
];

const link = "font-semibold underline underline-offset-4 hover:text-accent";

export function AboutPage() {
    useEffect(() => {
        window.scrollTo(0, 0);
        document.title = "About | Next Star Football";
    }, []);

    return (
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-14 pt-10 leading-relaxed md:pt-14">
            <div className="grid gap-x-14 gap-y-7 md:grid-cols-[21rem_1fr] md:items-center">
                <img
                    src="/nate-leland.jpg"
                    alt="Nate Leland"
                    width="800"
                    height="800"
                    className="h-auto w-60 rounded-full md:w-full"
                />
                <div>
                    <h1 className="display text-5xl leading-none sm:text-6xl">Nate Leland</h1>
                    <div className="mt-5 max-w-[62ch] space-y-4 text-lg">
                        {BIO.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                    </div>
                    <p className="mt-7 flex flex-wrap gap-x-8 gap-y-2 text-lg">
                        <a className={link} href={`mailto:${EMAIL}`}>{EMAIL}</a>
                        <a className={link} href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn</a>
                    </p>
                </div>
            </div>
        </main>
    );
}
