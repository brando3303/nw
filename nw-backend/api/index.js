const express = require("express");
const bodyParser = require("body-parser");
const routes = require("./routes");
const { runDailySync } = require("./cron/endpoints");

const port = 3030;
const app = express();
const cors = require('cors');
    
const allowedOrigins = ['https://nsf-nateleland.vercel.app', 'http://localhost:3000', 'https://www.nsf-nateleland.com', 'https://nsf-nateleland.com'];
const corsOptions = {
    origin: function (origin, callback) {
        if (allowedOrigins.indexOf(origin) !== -1 || !origin) { //also allow requests made directly to the server
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
};
app.use(cors(corsOptions));
    
app.use(bodyParser.json());
app.get('/playerRoster', routes.getPlayerList);
app.get('/player', routes.getPlayer);
app.get('/years', routes.getYearList);
app.get('/search', routes.searchPages);
app.get('/cron/endpoints', runDailySync);
app.listen(port, () => console.log(`Server listening on port ${port}`));

module.exports = app;

