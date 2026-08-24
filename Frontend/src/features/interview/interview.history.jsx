import React from 'react'
import { useNavigate } from 'react-router'

const InterviewHistoryList = ({ reports = [] }) => {
  const navigate = useNavigate()

  if (!reports || reports.length === 0) {
    return null
  }

  return (
    <div className="interview-history-container">
      <div className="history-header">
        <h2>Your Past Interview Reports</h2>
        <span className="reports-count">{reports.length} Reports</span>
      </div>

      <div className="history-grid">
        {reports.map((item) => {
          const score = item.matchScore ?? 0
          const scoreClass = score >= 80 ? 'score--high' : score >= 60 ? 'score--mid' : 'score--low'

          return (
            <div 
              key={item._id} 
              className="history-card"
              onClick={() => navigate(`/interview/report/${item._id}`)}
            >
              <div className="card-top">
                <div className="card-badge">REPORT</div>
                {item.matchScore !== undefined && (
                  <span className={`match-pill ${scoreClass}`}>
                    {score}% Match
                  </span>
                )}
              </div>

              <h3 className="card-title">{item.title || "Interview Analysis"}</h3>

              <div className="card-footer">
                <span className="card-date">
                  {new Date(item.createdAt || Date.now()).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </span>
                <span className="view-link">
                  View Report →
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default InterviewHistoryList
