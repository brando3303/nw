// helpers for reading the html the sync builds from a player's notion page. every report follows
// the same outline: "Name, Position, School", then "Label: value" lines, then titled sections.

const FACT_LABELS = {
    "Age (Draft)": "Draft age",
    "Arm Length": "Arm length",
    "Class": "Year",
};

// ie `6’ 3” ` -> `6′3″`
const formatHeight = (raw) => {
    const match = raw.match(/(\d+)\D+(\d+(?:\s+\d\/\d|\.\d+)?)/);
    return match ? `${match[1]}′${match[2]}″` : raw;
};

// ie `RS (SR)` -> `SR (RS)`, and `5` -> `5th`
const formatClass = (raw) => raw.replace(/^RS \((\w+)\)$/, "$1 (RS)").replace(/^5$/, "5th");

// placeholders for a value that isn't known yet
const isUnknown = (value) => /^(\?+|n\/a|tbd|-+)$/i.test(value);

const formatFact = (label, value) => {
    if (label === "Height") return formatHeight(value);
    if (label === "Weight" && /^\d+$/.test(value)) return `${value} lb`;
    if (label === "Class" || label === "Year") return formatClass(value);
    if (label === "Arm Length") return value.replace(/\s*["”″]+$/, "") + "″";
    return value;
};

// splits "Label: value", returns null for any other line
const parseFact = (line) => {
    const match = line.match(/^([^:.]{1,25}):\s*(.*)$/);
    return match ? { label: match[1].trim(), value: match[2].trim() } : null;
};

const parseSchool = (line) => {
    const parts = (line || "").split(",");
    return parts.length >= 3 ? parts.slice(2).join(",").trim() : null;
};

// the roster only carries the first 100 characters of each report, which is enough for the school
// and usually the height and weight. a line that got cut off is ignored.
export const parsePreview = (preview) => {
    const lines = [...(preview || "").matchAll(/<p>(.*?)<\/p>/g)].map((m) => m[1].trim());
    const facts = {};
    lines.slice(1).forEach((line) => {
        const fact = parseFact(line);
        if (fact?.value && !isUnknown(fact.value)) {
            facts[fact.label] = formatFact(fact.label, fact.value);
        }
    });
    return { school: parseSchool(lines[0]), height: facts.Height, weight: facts.Weight };
};

// returns { school, facts: [{label, value}], sections: [{title, blocks}] }, where a block is either
// { text } or { items: [text] }. anything that doesn't fit the outline is kept as plain text.
export const parseReport = (html) => {
    const root = new DOMParser().parseFromString(html || "", "text/html").body.firstElementChild;
    const report = { school: null, facts: [], sections: [] };
    let section = null;
    const addBlock = (block) => {
        if (section === null) {
            section = { title: null, blocks: [] };
            report.sections.push(section);
        }
        section.blocks.push(block);
    };

    [...(root?.children || [])].forEach((el, index) => {
        if (el.tagName === "UL") {
            addBlock({ items: [...el.children].map((li) => li.textContent.trim()).filter(Boolean) });
            return;
        }
        const text = el.textContent.trim();
        if (!text) {
            return;
        }
        const school = index === 0 ? parseSchool(text) : null;
        if (school) {
            report.school = school;
            return;
        }
        const fact = section === null ? parseFact(text) : null;
        const isBlankFact = fact && (fact.value === "" || isUnknown(fact.value)) && /^(Height|Weight|Age|Class|Year|Arm)/.test(fact.label);
        if (isBlankFact) {
            return;
        }
        if (fact?.value) {
            report.facts.push({
                label: FACT_LABELS[fact.label] || fact.label,
                value: formatFact(fact.label, fact.value),
            });
        } else if (text.endsWith(":") && text.length < 40) {
            section = { title: text.slice(0, -1), blocks: [] };
            report.sections.push(section);
        } else {
            addBlock({ text });
        }
    });
    return report;
};
