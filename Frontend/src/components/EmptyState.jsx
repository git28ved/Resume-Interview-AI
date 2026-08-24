import React from 'react'
import { Link } from 'react-router'

const EmptyState = ({
  title = "No Interview Reports Yet",
  description = "Create your first AI-powered interview preparation plan to get started.",
  actionText = "+ Prepare New Interview",
  actionLink = "/interview/new"
}) => {
  return (
    <div className="empty-state-card">
      <div className="empty-state-icon">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="9" y1="13" x2="15" y2="13"/>
          <line x1="9" y1="17" x2="13" y2="17"/>
        </svg>
      </div>
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-desc">{description}</p>
      {actionText && actionLink && (
        <Link to={actionLink} className="button primary-button empty-state-btn">
          {actionText}
        </Link>
      )}
    </div>
  )
}

export default EmptyState
