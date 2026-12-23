const { config } = require("dotenv");
const postgres = require("postgres");
const { NotionHelper } = require("./NotionHelper");

config();

const runPlayersSync = async ({ years = ["2025", "2026"], pushToDb = true } = {}) => {
    const database_key = process.env.VERCEL_POSTGRES_DB_URL;
    const notion_key = process.env.NOTION_API_KEY_NATE_LELAND_SCOUTING;

    if (!database_key) {
        throw new Error("Missing env VERCEL_POSTGRES_DB_URL");
    }
    if (!notion_key) {
        throw new Error("Missing env NOTION_API_KEY_NATE_LELAND_SCOUTING");
    }

    console.log("[sync] Retrieving notion pages...");
    const nh = new NotionHelper(notion_key);
    await nh.getData(years);

    console.log("[sync] Processing notion data...");
    const data = await nh.processDataToHTML();

    if (!Array.isArray(data)) {
        throw new Error("Processed data is not an array");
    }

    const foundYears = nh.foundYears;
    const missingYears = nh.missingYears;
    if (missingYears.length > 0) {
        console.warn("[sync] No notion page found for years: " + missingYears.join(", ") + ". Leaving their players unchanged.");
    }
    if (foundYears.length === 0) {
        throw new Error("No notion pages found for any of the years: " + years.join(", "));
    }

    if (pushToDb) {
        const sql = postgres(database_key);
        await sql`CREATE TABLE IF NOT EXISTS players (
             id SERIAL PRIMARY KEY,
             name Text,
             position Text,
             score Int,
             playerpage Text,
             playerpage_prev Text,
             date_edited Date,
             player_img Text,
             team_img Text,
             year Text
         )`;

        // keep the existing players of missing years, so a missing or unshared year page
        // doesn't wipe them. rows are reinserted in year order after restarting the ids,
        // so player ids (and /player?id= links) stay stable between syncs.
        await sql.begin(async (tx) => {
            const kept = missingYears.length === 0 ? [] : await tx`
                SELECT name, year, position, score, player_img, team_img, date_edited, playerpage, playerpage_prev
                FROM players WHERE year = ANY(${missingYears}) ORDER BY id`;
            const rows = years.flatMap((year) => [...kept, ...data].filter((p) => p.year === year));

            await tx`TRUNCATE TABLE players RESTART IDENTITY`;
            if (rows.length > 0) {
                await tx`INSERT INTO players ${tx(rows)}`;
            }
        });

        await sql.end({ timeout: 5 });
    }

    return {
        ok: true,
        count: data.length,
        years: foundYears,
        missingYears,
    };
};

module.exports = {
    runPlayersSync,
};
