const express = require('express');
const cron = require('node-cron');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

let sitesToWatch = [
    { name: "Google", url: "https://www.google.com", region: "US-EAST", type: "HTTPS" },
    { name: "YouTube", url: "https://www.youtube.com", region: "US-WEST", type: "HLS" },
    { name: "Wikipedia", url: "https://www.wikipedia.org", region: "EU-WEST", type: "HTTPS" },
    { name: "Bing", url: "https://www.bing.com", region: "US-EAST", type: "HTTPS" }, 
    { name: "GitHub", url: "https://github.com", region: "US-EAST", type: "GIT" },
    { name: "MDN Docs", url: "https://developer.mozilla.org", region: "GLOBAL", type: "HTTPS" }, 
    { name: "Discord", url: "https://discord.com", region: "US-CENTRAL", type: "WSS" },
    { name: "Netflix", url: "https://www.netflix.com", region: "GLOBAL", type: "HLS" },
    { name: "Amazon", url: "https://www.amazon.com", region: "US-EAST", type: "HTTPS" },
    { name: "Instagram", url: "https://www.instagram.com", region: "US-WEST", type: "HTTPS" },
    { name: "X (Twitter)", url: "https://x.com", region: "US-EAST", type: "WSS" }
];

let latestStatus = {}; 
let fullHistory = [];  
let siteStats = {}; 

const pingSite = async (site) => {
    const start = Date.now();
    if (!siteStats[site.name]) siteStats[site.name] = { checks: 0, successes: 0, minTime: 9999 };
    siteStats[site.name].checks++;
    try {
        await axios.get(site.url, { timeout: 5000, headers: { 'User-Agent': 'Mozilla/5.0' } });
        const duration = Date.now() - start;
        siteStats[site.name].successes++;
        if (duration < siteStats[site.name].minTime) siteStats[site.name].minTime = duration;
        const data = { 
            ...site, status: 'UP', time: duration, minTime: siteStats[site.name].minTime,
            uptime: ((siteStats[site.name].successes / siteStats[site.name].checks) * 100).toFixed(2),
            timestamp: new Date().toLocaleTimeString() 
        };
        latestStatus[site.name] = data;
        fullHistory.unshift(data);
        return data;
    } catch (error) {
        const data = { 
            ...site, status: 'DOWN', time: 0, minTime: siteStats[site.name].minTime === 9999 ? 0 : siteStats[site.name].minTime, 
            uptime: ((siteStats[site.name].successes / siteStats[site.name].checks) * 100).toFixed(2), timestamp: new Date().toLocaleTimeString() 
        };
        latestStatus[site.name] = data;
        fullHistory.unshift(data);
        return data;
    }
};

cron.schedule('*/10 * * * * *', async () => {
    for (let site of sitesToWatch) { await pingSite(site); }
    if (fullHistory.length > 300) fullHistory = fullHistory.slice(0, 300);
});

app.get('/api/logs', (req, res) => res.json({ live: Object.values(latestStatus), history: fullHistory }));
app.get('/api/refresh/:name', async (req, res) => {
    const site = sitesToWatch.find(s => s.name === req.params.name);
    if (!site) return res.status(404).send("Not found");
    const result = await pingSite(site);
    res.json(result);
});
app.post('/api/sites', (req, res) => {
    const { name, url, region, type } = req.body;
    sitesToWatch.push({ name, url, region: region || "GLOBAL", type: type || "HTTPS" });
    res.json({ success: true });
});

app.listen(5000, () => console.log("NexusCore Monitoring Server v4.0 Active"));