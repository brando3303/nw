require('dotenv').config();

// class years used when NSF_YEARS is not set
const DEFAULT_YEARS = ["2025", "2026"];

// returns the class years the site serves and the sync pulls, ie ["2025","2026"].
// set NSF_YEARS to a comma separated list (ie "2025,2026,2027") to change them.
const getYears = () => {
    const raw = process.env.NSF_YEARS;
    if (!raw) {
        return DEFAULT_YEARS;
    }
    const years = [...new Set(raw.split(",").map((y) => y.trim()).filter((y) => y.length > 0))];
    return years.length > 0 ? years.sort() : DEFAULT_YEARS;
};

module.exports = {
    getYears,
};
