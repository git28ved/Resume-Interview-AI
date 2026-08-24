import React, { useEffect } from 'react'
import { Link } from 'react-router'
import Navbar from '../components/Navbar'
import InterviewHistoryList from '../features/interview/interview.history'
import EmptyState from '../components/EmptyState'
import { useInterview } from '../features/interview/hooks/useInterview'
import { useAuth } from '../features/auth/hooks/useAuth'
import ErrorMessage from '../components/ErrorMessage'
import { SkeletonCard } from '../components/Loader'

const Dashboard = () => {
  const { user } = useAuth()
  const { reports, fetchAllReports, loading, interviewError } = useInterview()

  useEffect(() => {
    fetchAllReports()
    // fetchAllReports is provided by context and intentionally omitted because
    // its function identity changes with provider renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="page-wrapper dashboard-page">
      <Navbar />

      <main className="dashboard-content">
        {/* Header Greeting Bar */}
        <div className="dashboard-header">
          <div className="greeting-group">
            <h1>Hello, {user?.username || 'Candidate'} 👋</h1>
            <p className="dashboard-sub">Prepare smarter for your next tech interview with custom AI analysis.</p>
          </div>

          <div className="dashboard-cta">
            <Link to="/interview/new" className="button primary-button new-interview-btn">
              + New Interview
            </Link>
          </div>
        </div>

        <ErrorMessage message={interviewError} onRetry={fetchAllReports} />

        {/* Recent Interviews Section */}
        <section className="recent-interviews-section">
          {loading && reports.length === 0 ? (
            <div className="skeleton-grid">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : reports.length > 0 ? (
            <InterviewHistoryList reports={reports} />
          ) : (
            <EmptyState 
              title="No Interview Reports Found"
              description="Start your first AI preparation request by uploading a resume and pasting a target job description."
              actionText="+ Create Interview Strategy"
              actionLink="/interview/new"
            />
          )}
        </section>
      </main>
    </div>
  )
}

export default Dashboard
