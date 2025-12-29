# Internship Scraper Tool

## Overview
A web-based tool to automatically scrape and track internship and entry-level job opportunities.
Built with Node.js (Express + Puppeteer) and React (Vite).

## Prerequisities
- **Node.js**: You must have Node.js installed to run this application. [Download Node.js](https://nodejs.org/)

## Setup Instructions

### 1. Backend Setup
The backend handles the scraping logic.
```bash
cd server
npm install
node index.js
```
The server will start on `http://localhost:3000`.

### 2. Frontend Setup
The frontend provides the user interface.
```bash
cd client
npm install
npm run dev
```
The frontend will start on the URL provided by Vite (usually `http://localhost:5173`).

### 3. Usage
- Open the frontend URL.
- Click **"Start Scan"**.
- The tool will launch a browser in the background, scrape job listings, and display them on the dashboard.

## Troubleshooting
- **Scraping Errors**: If scraping fails, ensure you have a stable internet connection. Some sites may block automated requests.
- **Node Not Found**: If you see `command not found: node` or `npm`, please install Node.js and restart your terminal.
