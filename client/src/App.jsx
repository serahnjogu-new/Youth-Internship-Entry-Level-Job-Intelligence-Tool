import React, { useState, useEffect } from 'react';

function App() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [scanned, setScanned] = useState(false);

    const fetchJobs = async () => {
        try {
            const res = await fetch('/api/jobs');
            const data = await res.json();
            if (data.success) {
                setJobs(data.data);
            }
        } catch (err) {
            console.error("Error fetching jobs:", err);
        }
    };

    const handleScan = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/scan', { method: 'POST' });
            const data = await res.json();
            if (data.success) {
                setJobs(data.data);
                setScanned(true);
            }
        } catch (err) {
            console.error("Scan error:", err);
            alert("Failed to scan. Ensure backend is running.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    return (
        <div className="container">
            <header className="hero">
                <h1>Internship<span className="highlight">Scraper</span></h1>
                <p>Find your next opportunity with a single click.</p>

                <button
                    className="scan-btn"
                    onClick={handleScan}
                    disabled={loading}
                >
                    {loading ? (
                        <span className="loader"></span>
                    ) : (
                        <>
                            Start Scan
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                        </>
                    )}
                </button>
            </header>

            <main className="results-grid">
                {!scanned && jobs.length === 0 && !loading && (
                    <div className="empty-state">
                        <p>Ready to hunt? Click scan to fetch the latest internships.</p>
                    </div>
                )}

                {jobs.map((job, idx) => (
                    <a href={job.link} target="_blank" rel="noopener noreferrer" key={idx} className="job-card">
                        <div className="card-header">
                            <span className="company-name">{job.company}</span>
                            <span className="location">{job.location}</span>
                        </div>
                        <h2 className="job-title">{job.title}</h2>
                        <div className="card-footer">
                            <span className="source-tag">{job.source}</span>
                            <span className="apply-link">Apply Now &rarr;</span>
                        </div>
                    </a>
                ))}
            </main>
        </div>
    );
}

export default App;
