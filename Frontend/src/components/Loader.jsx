import React from 'react'

export const Loader = ({ message = "Loading..." }) => {
  return (
    <div className="loader-container">
      <div className="loading-spinner" />
      <p className="loader-text">{message}</p>
    </div>
  )
}

export const SkeletonCard = () => {
  return (
    <div className="skeleton-card">
      <div className="skeleton skeleton--title" />
      <div className="skeleton skeleton--subtitle" />
      <div className="skeleton skeleton--text" />
    </div>
  )
}

export default Loader
