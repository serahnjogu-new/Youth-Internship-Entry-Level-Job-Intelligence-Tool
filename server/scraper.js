const puppeteer = require('puppeteer');

async function scrapeWWR(page) {
  const url = 'https://weworkremotely.com/categories/remote-programming-jobs';
  console.log(`[WWR] Navigating to ${url}...`);
  await page.goto(url, { waitUntil: 'networkidle2' });

  return await page.evaluate(() => {
    const jobNodes = document.querySelectorAll('section.jobs article li:not(.view-all)');
    const extracted = [];

    jobNodes.forEach(node => {
      if (node.classList.contains('ad')) return;
      const anchor = node.querySelector('a');
      if (!anchor) return;

      const title = anchor.querySelector('.title')?.innerText.trim() || 'No Title';
      const company = anchor.querySelector('.company')?.innerText.trim() || 'Unknown Company';
      const location = anchor.querySelector('.region')?.innerText.trim() || 'Remote';
      const link = 'https://weworkremotely.com' + anchor.getAttribute('href');

      extracted.push({
        id: Math.random().toString(36).substr(2, 9),
        title,
        company,
        location,
        link,
        source: 'We Work Remotely',
        dateScraped: new Date().toISOString()
      });
    });
    return extracted.slice(0, 10);
  });
}

async function scrapeHackerNews(page) {
  const url = 'https://news.ycombinator.com/jobs';
  console.log(`[HN] Navigating to ${url}...`);
  await page.goto(url, { waitUntil: 'networkidle2' });

  return await page.evaluate(() => {
    const rows = document.querySelectorAll('.athing');
    const extracted = [];

    rows.forEach(row => {
      const titleLink = row.querySelector('.titleline > a');
      if (!titleLink) return;

      const title = titleLink.innerText.trim();
      const link = titleLink.getAttribute('href');
      // HN doesn't have structured company/location often, we assume header is title
      // We can try to parse "Company is hiring..."

      extracted.push({
        id: Math.random().toString(36).substr(2, 9),
        title: title,
        company: 'Y Combinator / Startup', // Placeholder as HN is mixed
        location: 'Remote/Onsite',
        link: link.startsWith('http') ? link : 'https://news.ycombinator.com/' + link,
        source: 'Hacker News',
        dateScraped: new Date().toISOString()
      });
    });
    return extracted.slice(0, 10);
  });
}

async function scrapeMyJobMag(page) {
  const url = 'https://www.myjobmag.co.ke/jobs-by-field/internships';
  console.log(`[MyJobMag] Navigating to ${url}...`);
  await page.goto(url, { waitUntil: 'networkidle2' });

  return await page.evaluate(() => {
    const jobNodes = document.querySelectorAll('ul.job-list > li.job-list-li');
    const extracted = [];

    jobNodes.forEach(node => {
      const titleLink = node.querySelector('h2 a');
      if (!titleLink) return;

      const title = titleLink.innerText.trim();
      const link = 'https://www.myjobmag.co.ke' + titleLink.getAttribute('href');

      let company = 'MyJobMag';
      const companyNode = node.querySelector('.job-item > div > a');
      if (companyNode) company = companyNode.innerText.trim();

      extracted.push({
        id: Math.random().toString(36).substr(2, 9),
        title,
        company,
        location: 'Kenya',
        link,
        source: 'MyJobMag (Kenya)',
        dateScraped: new Date().toISOString()
      });
    });
    return extracted.slice(0, 10);
  });
}

async function scrapeSafaricom(page) {
  // Safaricom careers often load dynamically and are protected. 
  // We will attempt to visit the main page and extract if possible, or return a generic link.
  const url = 'https://www.safaricom.co.ke/careers';
  console.log(`[Safaricom] Navigating to ${url}...`);
  try {
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 15000 });
  } catch (e) {
    console.log("Safaricom load timeout, using fallback");
  }

  return [{
    id: 'safaricom-link',
    title: 'View Safaricom Internships & Careers',
    company: 'Safaricom PLC',
    location: 'Nairobi, Kenya',
    link: 'https://www.safaricom.co.ke/careers',
    source: 'Safaricom Careers',
    dateScraped: new Date().toISOString()
  }];
}

async function scrapeKCB(page) {
  const url = 'https://ke.kcbgroup.com/about-us/careers';
  console.log(`[KCB] Navigating to ${url}...`);
  try {
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 15000 });
  } catch (e) { console.log("KCB load timeout"); }

  return [{
    id: 'kcb-link',
    title: 'View KCB Group Opportunities',
    company: 'KCB Group',
    location: 'Kenya',
    link: 'https://ke.kcbgroup.com/about-us/careers',
    source: 'KCB Group',
    dateScraped: new Date().toISOString()
  }];
}

async function scrapeUNCareers(page) {
  const url = 'https://careers.un.org/lbw/Home.aspx';
  console.log(`[UN] Navigating to ${url}...`);
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
  } catch (e) { console.log("UN load timeout"); }

  return [{
    id: 'un-link',
    title: 'Search UN Internships (Nairobi)',
    company: 'United Nations',
    location: 'Nairobi, Kenya',
    link: 'https://careers.un.org/lbw/Home.aspx',
    source: 'UN Careers',
    dateScraped: new Date().toISOString()
  }];
}

async function scrapeGoogle(page) {
  // Google careers uses strict anti-bot and complex dynamic loading.
  const url = 'https://www.google.com/about/careers/applications/jobs/results/?q=intern%20kenya';
  console.log(`[Google] Navigating to ${url}...`);

  return [{
    id: 'google-link',
    title: 'Google Internships in Kenya',
    company: 'Google',
    location: 'Nairobi, Kenya',
    link: url,
    source: 'Google Careers',
    dateScraped: new Date().toISOString()
  }];
}

async function scrapeJobs() {
  const browser = await puppeteer.launch({
    headless: "new",
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--ignore-certificate-errors']
  });

  try {
    const page = await browser.newPage();
    // Set a generic user agent to avoid immediate blocking
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36');

    console.log('Starting scrape...');

    // 1. We Work Remotely
    const wwrJobs = await scrapeWWR(page).catch(e => { console.error('WWR Error:', e); return []; });

    // 2. Hacker News
    const hnJobs = await scrapeHackerNews(page).catch(e => { console.error('HN Error:', e); return []; });

    // 3. MyJobMag (Kenyan Aggregator)
    const kenyaJobs = await scrapeMyJobMag(page).catch(e => { console.error('MyJobMag Error:', e); return []; });

    // 4. Enterprise Direct Links (Safaricom, KCB, UN, Google)
    // These are protected/complex sites, so we often return a direct search link item
    const safaricomLink = await scrapeSafaricom(page).catch(e => []);
    const kcbLink = await scrapeKCB(page).catch(e => []);
    const unLink = await scrapeUNCareers(page).catch(e => []);
    const googleLink = await scrapeGoogle(page).catch(e => []);

    const allJobs = [
      ...wwrJobs,
      ...hnJobs,
      ...kenyaJobs,
      ...safaricomLink,
      ...kcbLink,
      ...unLink,
      ...googleLink
    ];

    console.log(`Scrape complete. Total jobs: ${allJobs.length}`);

    return allJobs;
  } finally {
    await browser.close();
  }
}

module.exports = { scrapeJobs };
