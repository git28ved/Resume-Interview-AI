import React, { useState, useRef } from "react"
import { useInterview } from "./interview.context"
import ErrorMessage from "../../components/ErrorMessage"

const InterviewForm = () => {

    const {
        startInterview,
        loading,
        interviewError
    } = useInterview()


    const [jobDescription, setJobDescription] = useState("")

    const [selfDescription, setSelfDescription] =
        useState("")

    const [resumeFile, setResumeFile] =
        useState(null)

    const [resumeFileName, setResumeFileName] =
        useState("")

    const [fieldErrors, setFieldErrors] =
        useState({})


    const fileInputRef = useRef()


    // =========================================================
    // FILE CHANGE
    // =========================================================

    const handleFileChange = (e) => {

        const file =
            e.target.files[0]


        setFieldErrors(prev => ({
            ...prev,
            resume: null
        }))


        if (!file) {

            setResumeFile(null)
            setResumeFileName("")

            return
        }


        // =====================================================
        // PDF VALIDATION
        // =====================================================

        if (
            file.type !== "application/pdf" &&
            !file.name
                .toLowerCase()
                .endsWith(".pdf")
        ) {

            setFieldErrors(prev => ({
                ...prev,
                resume:
                    "⚠ Please upload a PDF resume."
            }))

            setResumeFile(null)
            setResumeFileName("")

            return
        }


        // =====================================================
        // FILE SIZE VALIDATION
        // =====================================================

        const MAX_SIZE =
            3 * 1024 * 1024


        if (file.size > MAX_SIZE) {

            setFieldErrors(prev => ({
                ...prev,
                resume:
                    "⚠ PDF file size must be 3 MB or smaller."
            }))

            setResumeFile(null)
            setResumeFileName("")

            return
        }


        setResumeFile(file)
        setResumeFileName(file.name)
    }


    // =========================================================
    // FORM VALIDATION
    // =========================================================

    const validateForm = () => {

        const errors = {}


        if (!jobDescription.trim()) {

            errors.jobDescription =
                "⚠ Target Job Description is required."
        }


        if (
            !resumeFile &&
            !selfDescription.trim()
        ) {

            errors.profile =
                "⚠ Either a PDF resume or a self-description is required."
        }


        setFieldErrors(errors)


        return Object.keys(errors).length === 0
    }


    // =========================================================
    // SUBMIT
    // =========================================================

    const handleSubmit = async (e) => {

        e.preventDefault()


        if (!validateForm()) {
            return
        }


        // =====================================================
        // CREATE MULTIPART FORM DATA
        // =====================================================

        const formData =
            new FormData()


        formData.append(
            "jobDescription",
            jobDescription.trim()
        )


        formData.append(
            "selfDescription",
            selfDescription.trim()
        )


        if (resumeFile) {

            // Backend expects "resume"

            formData.append(
                "resume",
                resumeFile
            )
        }


        try {

            await startInterview(formData)

        } catch (err) {

            // Error is handled by InterviewContext

            console.error(
                "Interview submission error:",
                err
            )
        }
    }


    // =========================================================
    // UI
    // =========================================================

    return (

        <div className="interview-form-container">

            <div className="form-header-intro">

                <h2>
                    Generate Your AI Interview Strategy
                </h2>

                <p>
                    Upload your resume or enter a
                    self-description alongside the
                    target job requirements to generate
                    tailored technical & behavioral
                    preparation.
                </p>

            </div>


            <ErrorMessage
                message={interviewError}
            />


            <form
                onSubmit={handleSubmit}
                className="interview-form"
            >

                <div className="form-grid">


                    {/* =================================================
                        JOB DESCRIPTION
                    ================================================= */}

                    <div className="form-panel panel--job">

                        <div className="panel-header">

                            <div className="panel-title">

                                <span className="panel-icon">

                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="18"
                                        height="18"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >

                                        <rect
                                            x="2"
                                            y="7"
                                            width="20"
                                            height="14"
                                            rx="2"
                                            ry="2"
                                        />

                                        <path
                                            d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"
                                        />

                                    </svg>

                                </span>

                                <h3>
                                    Target Job Description
                                </h3>

                            </div>


                            <span className="badge badge--required">
                                Required
                            </span>

                        </div>


                        <div className="form-group">

                            <textarea
                                value={jobDescription}

                                onChange={(e) => {

                                    setJobDescription(
                                        e.target.value
                                    )


                                    if (
                                        fieldErrors.jobDescription
                                    ) {

                                        setFieldErrors(prev => ({
                                            ...prev,
                                            jobDescription: null
                                        }))
                                    }

                                }}

                                className={
                                    `form-textarea ${
                                        fieldErrors.jobDescription
                                            ? "input-error"
                                            : ""
                                    }`
                                }

                                placeholder="Paste the full job description here... (e.g., Responsibilities, required technical skills, qualifications)"

                                rows={12}

                                maxLength={6000}
                            />


                            <div className="textarea-footer">

                                {fieldErrors.jobDescription ? (

                                    <span className="field-error-msg">

                                        {
                                            fieldErrors.jobDescription
                                        }

                                    </span>

                                ) : (

                                    <span className="char-count">

                                        {jobDescription.length}
                                        {" / 6000 chars"}

                                    </span>

                                )}

                            </div>

                        </div>

                    </div>


                    {/* =================================================
                        PROFILE
                    ================================================= */}

                    <div className="form-panel panel--profile">

                        <div className="panel-header">

                            <div className="panel-title">

                                <span className="panel-icon">

                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="18"
                                        height="18"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >

                                        <path
                                            d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"
                                        />

                                        <circle
                                            cx="12"
                                            cy="7"
                                            r="4"
                                        />

                                    </svg>

                                </span>

                                <h3>
                                    Your Profile
                                </h3>

                            </div>


                            <span className="badge badge--best">
                                PDF Resume or Bio
                            </span>

                        </div>


                        {/* =================================================
                            RESUME UPLOAD
                        ================================================= */}

                        <div className="form-group upload-group">

                            <label className="input-label">

                                Upload Resume PDF

                                <span className="label-sub">
                                    {" "}
                                    (Maximum 3 MB)
                                </span>

                            </label>


                            <div
                                className={
                                    `dropzone-box ${
                                        resumeFileName
                                            ? "has-file"
                                            : ""
                                    } ${
                                        fieldErrors.resume
                                            ? "dropzone-error"
                                            : ""
                                    }`
                                }

                                onClick={() =>
                                    fileInputRef.current?.click()
                                }
                            >

                                <div className="dropzone-icon">

                                    {resumeFileName ? (

                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="28"
                                            height="28"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="#10b981"
                                            strokeWidth="2.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >

                                            <polyline points="20 6 9 17 4 12"/>

                                        </svg>

                                    ) : (

                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="28"
                                            height="28"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >

                                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>

                                            <polyline points="17 8 12 3 7 8"/>

                                            <line
                                                x1="12"
                                                y1="3"
                                                x2="12"
                                                y2="15"
                                            />

                                        </svg>

                                    )}

                                </div>


                                <div className="dropzone-text">

                                    {resumeFileName ? (

                                        <>
                                            <p className="file-name">
                                                {resumeFileName}
                                            </p>

                                            <p className="file-sub">
                                                Click to select a different PDF
                                            </p>
                                        </>

                                    ) : (

                                        <>
                                            <p className="drop-title">
                                                Click to select PDF resume
                                            </p>

                                            <p className="drop-sub">
                                                PDF documents up to 3 MB allowed
                                            </p>
                                        </>

                                    )}

                                </div>


                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    name="resume"
                                    accept="application/pdf,.pdf"
                                    onChange={handleFileChange}
                                    style={{
                                        display: "none"
                                    }}
                                />

                            </div>


                            {fieldErrors.resume && (

                                <span className="field-error-msg">

                                    {fieldErrors.resume}

                                </span>

                            )}

                        </div>


                        {/* =================================================
                            OR
                        ================================================= */}

                        <div className="or-divider">
                            <span>OR</span>
                        </div>


                        {/* =================================================
                            SELF DESCRIPTION
                        ================================================= */}

                        <div className="form-group">

                            <label
                                className="input-label"
                                htmlFor="selfDescription"
                            >
                                Quick Self-Description
                            </label>


                            <textarea
                                id="selfDescription"

                                value={selfDescription}

                                onChange={(e) => {

                                    setSelfDescription(
                                        e.target.value
                                    )


                                    if (fieldErrors.profile) {

                                        setFieldErrors(prev => ({
                                            ...prev,
                                            profile: null
                                        }))
                                    }

                                }}

                                className="form-textarea form-textarea--short"

                                placeholder="Describe your background, years of experience, primary tech stack, past projects, and key strengths..."

                                rows={4}
                            />

                        </div>


                        {fieldErrors.profile && (

                            <span className="field-error-msg">

                                {fieldErrors.profile}

                            </span>

                        )}

                    </div>

                </div>


                {/* =====================================================
                    SUBMIT BAR
                ===================================================== */}

                <div className="form-submit-bar">

                    <div className="submit-note">

                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >

                            <circle
                                cx="12"
                                cy="12"
                                r="10"
                            />

                            <line
                                x1="12"
                                y1="16"
                                x2="12"
                                y2="12"
                            />

                            <line
                                x1="12"
                                y1="8"
                                x2="12.01"
                                y2="8"
                            />

                        </svg>


                        <span>
                            AI processing happens asynchronously.
                        </span>

                    </div>


                    <button
                        type="submit"
                        className="button primary-button submit-btn"
                        disabled={loading}
                    >

                        {loading
                            ? "Starting Analysis..."
                            : "✨ Generate Interview Strategy"
                        }

                    </button>

                </div>

            </form>

        </div>
    )
}


export default InterviewForm