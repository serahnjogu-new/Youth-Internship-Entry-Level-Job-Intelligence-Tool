import React, { useState, useEffect } from 'react';

function App() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [scanned, setScanned] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState('All');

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

    // Get unique categories and sort them with custom order
    const uniqueCategories = [...new Set(jobs.map(job => job.category || 'Other Types'))];

    // Define priority order
    const priority = [
        'Data Science',
        'Data Analysis',
        'Data Engineering',
        'Software Engineering',
        'Product Management',
        'Design & Creative',
        'Marketing & Sales'
    ];

    const categories = uniqueCategories.sort((a, b) => {
        const idxA = priority.indexOf(a);
        const idxB = priority.indexOf(b);

        // If both are in priority list, sort by index
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        // If only A is in priority, it comes first
        if (idxA !== -1) return -1;
        // If only B is in priority, it comes first
        if (idxB !== -1) return 1;

        // Otherwise sort alphabetically
        return a.localeCompare(b);
    });

    // Move 'Other Types' to second to last, and 'All' to the very end
    const otherIndex = categories.indexOf('Other Types');
    if (otherIndex > -1) {
        categories.splice(otherIndex, 1);
        categories.push('Other Types');
    }
    categories.push('All'); // 'All' is last as requested

    // Filter jobs
    const filteredJobs = selectedCategory === 'All'
        ? jobs
        : jobs.filter(job => (job.category || 'Other Types') === selectedCategory);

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

            {/* Category Filter UI */}
            {jobs.length > 0 && (
                <div className="filter-container" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '2rem' }}>
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            style={{
                                padding: '8px 16px',
                                borderRadius: '20px',
                                border: '1px solid var(--accent)',
                                background: selectedCategory === cat ? 'var(--accent)' : 'transparent',
                                color: selectedCategory === cat ? '#0b0c10' : 'var(--text-secondary)',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                fontSize: '0.9rem'
                            }}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            )}

            <main className="results-grid">
                {!scanned && jobs.length === 0 && !loading && (
                    <div className="empty-state">
                        <p>Ready to hunt? Click scan to fetch the latest internships.</p>
                    </div>
                )}

                {filteredJobs.map((job, idx) => (
                    <a href={job.link} target="_blank" rel="noopener noreferrer" key={idx} className="job-card">
                        <div className="card-header">
                            <span className="company-name">{job.company}</span>
                            <span className="location">{job.location}</span>
                        </div>
                        <h2 className="job-title">{job.title}</h2>
                        <div style={{ margin: '8px 0', fontSize: '0.8rem', color: 'var(--accent)' }}>
                            {job.category}
                        </div>
                        <div className="card-footer">
                            <span className="source-tag">{job.source}</span>
                            <span className="apply-link">Apply Now &rarr;</span>
                        </div>
                    </a>
                ))}
            </main>

            <footer style={{
                textAlign: 'center',
                padding: '2rem 0',
                marginTop: '4rem',
                borderTop: '1px solid rgba(255,255,255,0.1)',
                color: 'var(--text-secondary)'
            }}>
                <p>Made with <span style={{ color: 'var(--contact-accent)' }}>&#10084;</span> by <strong>Serah Njogu</strong></p>
                <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
                    Email: <a href="mailto:serahnjogu58@gmail.com" style={{ color: 'var(--contact-accent)', textDecoration: 'none' }}>serahnjogu58@gmail.com</a>
                </p>
            </footer>
        </div>
    );
}

export default App;
