const puppeteer = require('puppeteer');

// Helper: Assign category based on title/company
function assignCategory(title, company) {
  const t = title.toLowerCase();
  const c = company.toLowerCase();

  // Specific Data Categories
  if (t.includes('data science') || t.includes('data scientist') || t.includes('machine learning') || t.includes('ai ')) {
    return 'Data Science';
  }
  if (t.includes('data analy') || t.includes('business intelligence') || t.includes('tableau') || t.includes('power bi')) {
    return 'Data Analysis';
  }
  if (t.includes('data engineer') || t.includes('etl') || t.includes('pipeline') || t.includes('spark') || t.includes('hadoop')) {
    return 'Data Engineering';
  }

  // Software Engineering
  if (t.includes('software') || t.includes('developer') || t.includes('frontend') || t.includes('backend') || t.includes('full stack') || t.includes('react') || t.includes('node') || t.includes('web')) {
    return 'Software Engineering';
  }
  // Product & Design
  if (t.includes('product') || t.includes('manager') || t.includes('owner')) {
    return 'Product Management';
  }
  if (t.includes('design') || t.includes('ux') || t.includes('ui') || t.includes('creative')) {
    return 'Design & Creative';
  }
  // Business
  if (t.includes('marketing') || t.includes('sales') || t.includes('business') || t.includes('social media') || t.includes('growth')) {
    return 'Marketing & Sales';
  }
  return 'Other Types';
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
        title,
        company,
        location: 'Kenya',
        link,
        source: 'MyJobMag (Kenya)'
      });
    });
    return extracted.slice(0, 15);
  });
}

async function scrapeBrighterMonday(page) {
  const url = 'https://www.brightermonday.co.ke/jobs/internships-graduate?page=1';
  console.log(`[BrighterMonday] Navigating to ${url}...`);
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  } catch (e) {
    console.log("[BrighterMonday] Timeout");
    return [];
  }

  return await page.evaluate(() => {
    const jobNodes = document.querySelectorAll('div[data-cy="listing-cards-components"] > div');
    const extracted = [];

    jobNodes.forEach(node => {
      const titleNode = node.querySelector('a p'); // Often the title is in a p tag inside an a tag
      if (!titleNode) return;

      const title = titleNode.innerText.trim();
      const linkNode = node.querySelector('a');
      const link = linkNode ? linkNode.href : 'https://www.brightermonday.co.ke/jobs';

      let company = 'BrighterMonday';
      const companyNode = node.querySelector('p.text-sm.text-gray-500'); // Heuristic selector
      if (companyNode) company = companyNode.innerText.trim();

      extracted.push({
        title,
        company,
        location: 'Kenya',
        link,
        source: 'BrighterMonday (Kenya)'
      });
    });
    return extracted.slice(0, 15);
  });
}

async function scrapeSafaricom(page) {
  return [{
    title: 'View Safaricom Internships & Careers',
    company: 'Safaricom PLC',
    location: 'Nairobi, Kenya',
    link: 'https://www.safaricom.co.ke/careers',
    source: 'Safaricom Careers'
  }];
}

async function scrapeKCB(page) {
  return [{
    title: 'View KCB Group Opportunities',
    company: 'KCB Group',
    location: 'Kenya',
    link: 'https://ke.kcbgroup.com/about-us/careers',
    source: 'KCB Group'
  }];
}

async function scrapeUNCareers(page) {
  return [{
    title: 'Search UN Internships (Nairobi)',
    company: 'United Nations',
    location: 'Nairobi, Kenya',
    link: 'https://careers.un.org/lbw/Home.aspx',
    source: 'UN Careers'
  }];
}

async function scrapeGoogle(page) {
  const url = 'https://www.google.com/about/careers/applications/jobs/results/?q=intern%20kenya';
  return [{
    title: 'Google Internships in Kenya',
    company: 'Google',
    location: 'Nairobi, Kenya',
    link: url,
    source: 'Google Careers'
  }];
}

async function scrapeNCBA(page) {
  return [{
    title: 'View NCBA Group Careers',
    company: 'NCBA Group',
    location: 'Kenya',
    link: 'https://ke.ncbagroup.com/careers',
    source: 'NCBA Group'
  }];
}

async function scrapeMicrosoft(page) {
  const url = 'https://careers.microsoft.com/us/en/search-results?q=kenya';
  return [{
    title: 'Microsoft Careers in Kenya',
    company: 'Microsoft',
    location: 'Nairobi, Kenya',
    link: url,
    source: 'Microsoft Careers'
  }];
}

async function scrapeFuzu(page) {
  return [{
    title: 'View All Fuzu Internships',
    company: 'Fuzu (Aggregator)',
    location: 'Kenya',
    link: 'https://www.fuzu.com/kenya',
    source: 'Fuzu'
  }];
}

async function scrapeJobs() {
  const browser = await puppeteer.launch({
    headless: "new",
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--ignore-certificate-errors']
  });

  try {
    const page = await browser.newPage();
    // Use a common desktop user agent to avoid bot detection
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

    console.log('Starting scrape...');

    // Execute sequentially to avoid race conditions on the single 'page' instance
    const kenyaJobs = await scrapeMyJobMag(page).catch(e => { console.error('MyJobMag Error:', e); return []; });
    const brighterJobs = await scrapeBrighterMonday(page).catch(e => { console.error('BrighterMonday Error:', e); return []; });

    // Static links (no page needed)
    const safaricomLink = await scrapeSafaricom(page).catch(e => []);
    const kcbLink = await scrapeKCB(page).catch(e => []);
    const unLink = await scrapeUNCareers(page).catch(e => []);
    const googleLink = await scrapeGoogle(page).catch(e => []);
    const ncbaLink = await scrapeNCBA(page).catch(e => []);
    const microsoftLink = await scrapeMicrosoft(page).catch(e => []);
    const fuzuLink = await scrapeFuzu(page).catch(e => []);

    let allJobs = [
      ...kenyaJobs,
      ...brighterJobs,
      ...safaricomLink,
      ...kcbLink,
      ...unLink,
      ...googleLink,
      ...ncbaLink,
      ...microsoftLink,
      ...fuzuLink
    ];

    // Post-process: Add IDs, Categories, Dates
    allJobs = allJobs.map(job => ({
      ...job,
      id: Math.random().toString(36).substr(2, 9),
      category: assignCategory(job.title, job.company),
      dateScraped: new Date().toISOString()
    }));

    console.log(`Scrape complete.Total jobs: ${allJobs.length} `);
    return allJobs;

  } finally {
    await browser.close();
  }
}

module.exports = { scrapeJobs };
