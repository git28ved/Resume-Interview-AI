import React from 'react'
import { Link } from 'react-router'
import Navbar from '../components/Navbar'
import { useAuth } from '../features/auth/hooks/useAuth'

const Home = () => {
  const { user } = useAuth()

  return (
    <div className="page-wrapper home-page-container">
      <Navbar />

      <main className="home-hero">
        <div className="hero-content">
          <div className="hero-pill">
            <span className="pill-sparkle">✨</span> AI-POWERED INTERVIEW PREPARATION PLATFORM
          </div>

          <h1 className="hero-title">
            Land Your Dream Tech Job With <span className="hero-highlight">AI-Tailored</span> Strategies
          </h1>

          <p className="hero-subtitle">
            Upload your resume, paste any job description, and let our asynchronous AI worker queue generate personalized technical questions, STAR behavioral frameworks, skill gap analyses, and ATS resume PDFs.
          </p>

          <div className="hero-cta-group">
            {user ? (
              <Link to="/dashboard" className="button primary-button hero-btn">
                Go to My Dashboard →
              </Link>
            ) : (
              <>
                <Link to="/register" className="button primary-button hero-btn">
                  Start Preparing Now →
                </Link>
                <Link to="/login" className="button secondary-button hero-btn">
                  Log In
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Feature Cards Grid */}
        <section className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
              </svg>
            </div>
            <h3>PDF Resume Analysis</h3>
            <p>Direct parsing of PDF resumes matched side-by-side against specific job requirements.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
              </svg>
            </div>
            <h3>Asynchronous BullMQ Pipeline</h3>
            <p>Powered by Redis worker queues so your requests process reliably without browser timeouts.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="16 18 22 12 16 6"/>
                <polyline points="8 6 2 12 8 18"/>
              </svg>
            </div>
            <h3>Technical & Behavioral Q&A</h3>
            <p>Targeted interview questions with interviewer intentions and suggested model answers.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
              </svg>
            </div>
            <h3>ATS Resume Export</h3>
            <p>Instantly generate and download tailored ATS-formatted PDF resumes based on your report.</p>
          </div>
        </section>
      </main>

      <footer className="home-footer">
        <p>© 2026 INTERVIEW AI. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default Home
