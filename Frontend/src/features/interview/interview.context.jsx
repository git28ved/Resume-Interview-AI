/* eslint-disable react-refresh/only-export-components */
import {
    createContext,
    useContext,
    useEffect,
    useRef,
    useState
} from "react"

import {
    generateInterview,
    getInterviewStatus,
    getInterviewReport,
    getAllInterviewReports,
    downloadResumePdf
} from "./interview.api"

export const InterviewContext = createContext()

export const InterviewProvider = ({ children }) => {
    const [loading, setLoading] = useState(false)
    const [report, setReport] = useState(null)
    const [reports, setReports] = useState([])
    const [interviewError, setInterviewError] = useState("")
    const [jobId, setJobId] = useState(null)
    const [jobStatus, setJobStatus] = useState("")

    const pollingRef = useRef(null)

    const stopPolling = () => {
        if (pollingRef.current) {
            clearTimeout(pollingRef.current)
            pollingRef.current = null
        }
    }

    const pollInterviewStatus = async (id) => {
        try {
            const data = await getInterviewStatus(id)
            const status = data.status

            setJobStatus(status)

            if (status === "completed") {
                stopPolling()

                const reportId = data.result?.reportId

                if (!reportId) {
                    throw new Error(
                        "Interview completed but report ID was not returned."
                    )
                }

                const reportData = await getInterviewReport(reportId)
                setReport(reportData.interviewReport)
                setLoading(false)
                return
            }

            if (status === "failed") {
                stopPolling()
                setInterviewError(
                    data.failedReason ||
                    data.message ||
                    "Interview generation failed."
                )
                setLoading(false)
                return
            }

            // queued / processing / unknown transient state
            pollingRef.current = setTimeout(() => {
                pollInterviewStatus(id)
            }, 2000)
        } catch (error) {
            console.error("Interview polling error:", error)
            stopPolling()
            setInterviewError(
                error.message || "Failed to check interview status."
            )
            setJobStatus("failed")
            setLoading(false)
        }
    }

    const startInterview = async (formData) => {
        try {
            stopPolling()

            setLoading(true)
            setInterviewError("")
            setReport(null)
            setJobId(null)
            setJobStatus("queued")

            const data = await generateInterview(formData)
            const newJobId = data.jobId

            if (!newJobId) {
                throw new Error("Backend did not return a job ID.")
            }

            setJobId(String(newJobId))
            pollInterviewStatus(String(newJobId))
        } catch (error) {
            console.error("Start interview error:", error)

            setInterviewError(
                error.message || "Failed to start interview."
            )
            setJobStatus("failed")
            setLoading(false)
        }
    }

    const fetchReport = async (reportId) => {
        try {
            setLoading(true)
            setInterviewError("")

            const data = await getInterviewReport(reportId)
            setReport(data.interviewReport)
        } catch (error) {
            console.error("Fetch report error:", error)

            setInterviewError(
                error.message || "Failed to fetch interview report."
            )
        } finally {
            setLoading(false)
        }
    }

    const fetchAllReports = async () => {
        try {
            setLoading(true)
            setInterviewError("")

            const data = await getAllInterviewReports()

            setReports(data.interviewReports || [])
        } catch (error) {
            console.error("Fetch reports error:", error)

            setInterviewError(
                error.message || "Failed to fetch interview reports."
            )
        } finally {
            setLoading(false)
        }
    }

    const getResumePdf = async (interviewReportId) => {
        try {
            setLoading(true)
            setInterviewError("")

            const blob = await downloadResumePdf(interviewReportId)

            const url = window.URL.createObjectURL(blob)
            const anchor = document.createElement("a")

            anchor.href = url
            anchor.download = `resume_${interviewReportId}.pdf`
            document.body.appendChild(anchor)
            anchor.click()
            anchor.remove()

            window.URL.revokeObjectURL(url)
        } catch (error) {
            console.error("Resume PDF error:", error)

            setInterviewError(
                error.message || "Failed to generate resume PDF."
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        return () => {
            stopPolling()
        }
    }, [])

    return (
        <InterviewContext.Provider
            value={{
                loading,
                setLoading,

                report,
                setReport,

                reports,
                setReports,

                interviewError,
                setInterviewError,

                jobId,
                jobStatus,

                startInterview,
                pollInterviewStatus,
                fetchReport,
                fetchAllReports,
                getResumePdf,
                stopPolling
            }}
        >
            {children}
        </InterviewContext.Provider>
    )
}

export const useInterview = () => {
    const context = useContext(InterviewContext)

    if (!context) {
        throw new Error(
            "useInterview must be used inside an InterviewProvider"
        )
    }

    return context
}
