const express = require('express');
const cors = require('cors');
const { scrapeJobs } = require('./scraper');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

let jobCache = [];

app.get('/api/jobs', (req, res) => {
    res.json({
        success: true,
        count: jobCache.length,
        data: jobCache,
        timestamp: new Date().toISOString()
    });
});

app.post('/api/scan', async (req, res) => {
    try {
        console.log('Starting scan...');
        const jobs = await scrapeJobs();
        jobCache = jobs; // specific simple in-memory cache
        console.log(`Scan complete. Found ${jobs.length} jobs.`);
        res.json({ success: true, count: jobs.length, data: jobs });
    } catch (error) {
        console.error('Scraping error:', error);
        res.status(500).json({ success: false, error: 'Failed to scrape jobs' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
