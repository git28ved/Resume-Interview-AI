const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000"
const API_URL = BASE_URL.endsWith("/api") ? BASE_URL : `${BASE_URL}/api`

async function parseResponse(response) {
    const contentType = response.headers.get("content-type") || ""

    if (contentType.includes("application/json")) {
        return response.json()
    }

    return response
}

/**
 * Submit interview request to the BullMQ-backed API.
 * The backend returns immediately with a jobId.
 */
export async function generateInterview(formData) {
    const response = await fetch(`${API_URL}/interview/`, {
        method: "POST",
        credentials: "include",
        body: formData
    })

    const data = await parseResponse(response)

    if (!response.ok) {
        throw new Error(data?.message || "Failed to start interview generation.")
    }

    return data
}

/**
 * Poll BullMQ job status.
 * Backend statuses: queued, processing, completed, failed.
 */
export async function getInterviewStatus(jobId) {
    const response = await fetch(
        `${API_URL}/interview/status/${encodeURIComponent(jobId)}`,
        {
            method: "GET",
            credentials: "include"
        }
    )

    const data = await parseResponse(response)

    if (!response.ok) {
        throw new Error(data?.message || "Failed to fetch interview status.")
    }

    return data
}

/**
 * Get one interview report.
 */
export async function getInterviewReport(reportId) {
    const response = await fetch(
        `${API_URL}/interview/report/${encodeURIComponent(reportId)}`,
        {
            method: "GET",
            credentials: "include"
        }
    )

    const data = await parseResponse(response)

    if (!response.ok) {
        throw new Error(data?.message || "Failed to fetch interview report.")
    }

    return data
}

/**
 * Get all interview reports for the logged-in user.
 */
export async function getAllInterviewReports() {
    const response = await fetch(`${API_URL}/interview/`, {
        method: "GET",
        credentials: "include"
    })

    const data = await parseResponse(response)

    if (!response.ok) {
        throw new Error(data?.message || "Failed to fetch interview reports.")
    }

    return data
}

/**
 * Generate an ATS-friendly resume PDF and return it as a Blob.
 */
export async function downloadResumePdf(interviewReportId) {
    const response = await fetch(
        `${API_URL}/interview/resume/pdf/${encodeURIComponent(interviewReportId)}`,
        {
            method: "POST",
            credentials: "include"
        }
    )

    if (!response.ok) {
        let message = "Failed to generate resume PDF."

        try {
            const data = await response.json()
            message = data?.message || message
        } catch {
            // Response was not JSON.
        }

        throw new Error(message)
    }

    return response.blob()
}
