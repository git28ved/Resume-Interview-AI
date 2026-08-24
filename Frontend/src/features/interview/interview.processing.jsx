import React from "react"
import { useInterview } from "./interview.context"

const steps = [
    {
        key: "queued",
        title: "Request queued",
        description: "Your request has been accepted by the Express API and added to BullMQ."
    },
    {
        key: "processing",
        title: "AI processing",
        description: "The worker is parsing your resume and generating the interview strategy with Gemini."
    },
    {
        key: "completed",
        title: "Report ready",
        description: "The report has been saved to MongoDB and is ready to view."
    }
]

const getStepState = (status, index) => {
    if (status === "failed") return index === 0 ? "completed" : "pending"
    if (status === "completed") return "completed"
    if (status === "processing") {
        return index === 0 ? "completed" : index === 1 ? "active" : "pending"
    }
    // queued / waiting / initial
    return index === 0 ? "active" : "pending"
}

const InterviewProcessing = () => {
    const { jobId, jobStatus, interviewError } = useInterview()

    const failed = jobStatus === "failed"
    const statusLabel =
        jobStatus === "processing"
            ? "Processing"
            : jobStatus === "queued"
                ? "Queued"
                : failed
                    ? "Failed"
                    : "Preparing"

    return (
        <main className="processing-screen-container">
            <div className="processing-card">
                <div className="processing-header">
                    <div className={`ai-orb-wrapper ${failed ? "is-failed" : ""}`}>
                        <div className={`ai-orb ${failed ? "ai-orb--failed" : "ai-orb--active"}`}>
                            <div className="ai-orb-inner" />
                        </div>
                    </div>

                    <h2 className="processing-title">
                        {failed
                            ? "⚠️ Interview generation failed"
                            : "✨ Generating your AI interview strategy"}
                    </h2>

                    <p className="processing-subtitle">
                        {failed
                            ? interviewError || "The background job failed. Please try again."
                            : "Your request is being processed asynchronously. You can keep this page open while the worker completes the job."}
                    </p>

                    {jobId && (
                        <div className="job-id-badge">
                            Job ID: <code>#{jobId}</code>
                            {" • "}
                            Status: <strong className="status-highlight">
                                {statusLabel}
                            </strong>
                        </div>
                    )}
                </div>

                <div className="processing-steps-list">
                    {steps.map((step, index) => {
                        const state = getStepState(jobStatus, index)

                        return (
                            <div
                                key={step.key}
                                className={`step-item step-item--${state}`}
                            >
                                <span className="step-icon">
                                    {state === "completed"
                                        ? "✓"
                                        : state === "active"
                                            ? "◉"
                                            : "○"}
                                </span>

                                <div className="step-info">
                                    <p className="step-title">{step.title}</p>
                                    <p className="step-desc">{step.description}</p>
                                </div>
                            </div>
                        )
                    })}
                </div>

                <div className="processing-bar-wrapper">
                    <div
                        className={`processing-bar ${
                            failed
                                ? "processing-bar--failed"
                                : "processing-bar--animating"
                        }`}
                    />
                </div>

                {failed && (
                    <div className="processing-actions">
                        <button
                            className="button primary-button"
                            onClick={() => window.location.reload()}
                        >
                            Try Again
                        </button>
                    </div>
                )}
            </div>
        </main>
    )
}

export default InterviewProcessing
