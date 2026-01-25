import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import SearchSection from './SearchSection.jsx';
import './Jobs.css';

function Jobs() {
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const navigate = useNavigate();
  
  const handleJobClick = (job) => {
    navigate(`/jobs/${job.id}`, { state: { job } });
  };

  const [jobs] = useState([]);

  return (
    <>
    <Header />
    <SearchSection />

    <div className="jobs-page">
      <div className="container">
        <div className="jobs-header">
          <div className="jobs-header-content">
            <h1 className="jobs-title">Find Your Dream Chef Job</h1>
            <p className="jobs-subtitle">{jobs.length} jobs available</p>
          </div>
          <div className="view-toggle">
            <button
              className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Grid View"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <rect x="2" y="2" width="6" height="6" stroke="currentColor" strokeWidth="2" fill="none"/>
                <rect x="12" y="2" width="6" height="6" stroke="currentColor" strokeWidth="2" fill="none"/>
                <rect x="2" y="12" width="6" height="6" stroke="currentColor" strokeWidth="2" fill="none"/>
                <rect x="12" y="12" width="6" height="6" stroke="currentColor" strokeWidth="2" fill="none"/>
              </svg>
            </button>
            <button
              className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
              title="List View"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <rect x="2" y="2" width="16" height="3" stroke="currentColor" strokeWidth="2" fill="none"/>
                <rect x="2" y="8.5" width="16" height="3" stroke="currentColor" strokeWidth="2" fill="none"/>
                <rect x="2" y="15" width="16" height="3" stroke="currentColor" strokeWidth="2" fill="none"/>
              </svg>
            </button>
          </div>
        </div>

        <div className={`jobs-content ${viewMode}`}>
          {jobs.length === 0 && (
            <div className="jobs-empty">
              <p>No jobs available yet. Check back later or post a job if you&apos;re an employer.</p>
            </div>
          )}
          {jobs.map(job => (
            <div 
              key={job.id} 
              className={`job-card ${viewMode}`}
              onClick={() => handleJobClick(job)}
            >
              <div className="job-card-header">
                <div className="job-title-section">
                  <h2 className="job-title">{job.title}</h2>
                  <p className="job-company">{job.company}</p>
                </div>
                <button className="job-save-btn" title="Save job">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M19 21L12 16L5 21V5C5 4.46957 5.21071 3.96086 5.58579 3.58579C5.96086 3.21071 6.46957 3 7 3H17C17.5304 3 18.0391 3.21071 18.4142 3.58579C18.7893 3.96086 19 4.46957 19 5V21Z" stroke="#666" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              </div>
              
              <div className="job-details">
                <div className="job-location">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 8C9.10457 8 10 7.10457 10 6C10 4.89543 9.10457 4 8 4C6.89543 4 6 4.89543 6 6C6 7.10457 6.89543 8 8 8Z" stroke="#666" strokeWidth="1.5"/>
                    <path d="M8 14.6667C10.6667 12 13.3333 9.33333 13.3333 6C13.3333 3.29543 11.1046 1.06667 8.4 1.06667C5.69543 1.06667 3.46667 3.29543 3.46667 6C3.46667 9.33333 6.13333 12 8.8 14.6667" stroke="#666" strokeWidth="1.5"/>
                  </svg>
                  <span>{job.location}</span>
                </div>
                <div className="job-salary">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 1V15M4 5H12M4 9H12" stroke="#0a6629" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  <span>{job.salary}</span>
                </div>
                <div className="job-type">
                  <span className="job-type-badge">{job.type}</span>
                </div>
              </div>

              <p className="job-description">{job.description}</p>

              <div className="job-skills">
                {job.skills.map((skill, index) => (
                  <span key={index} className="job-skill-tag">{skill}</span>
                ))}
              </div>

              <div className="job-footer">
                <span className="job-posted">Posted {job.posted}</span>
                <button 
                  className="job-apply-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleJobClick(job);
                  }}
                >
                  Apply Now
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
    </>
  );
}

export default Jobs;

