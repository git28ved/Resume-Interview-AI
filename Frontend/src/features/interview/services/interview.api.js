// Compatibility layer: the active interview API lives in ../interview.api.js
export {
    generateInterview as generateInterviewReport,
    getInterviewReport as getInterviewReportById,
    getAllInterviewReports,
    downloadResumePdf as generateResumePdf,
} from "../interview.api"
