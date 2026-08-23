const pdfParse = require("pdf-parse")
const {
    generateInterviewReport,
    generateResumePdf
} = require("../services/ai.service")

const interviewReportModel = require("../models/interviewReport.model")

/**
 * @description Generate interview report based on user self description, resume and job description.
 */
async function generateInterViewReportController(req, res) {
    try {
        const { selfDescription, jobDescription } = req.body

        // Validate job description
        if (!jobDescription || !jobDescription.trim()) {
            return res.status(400).json({
                message: "Job description is required."
            })
        }

        // Validate resume/self description
        if (!req.file && (!selfDescription || !selfDescription.trim())) {
            return res.status(400).json({
                message: "Either a resume or self description is required."
            })
        }

        // =========================================================
        // 1. PDF PARSING
        // =========================================================

        let resumeText = ""

        const pdfStart = process.hrtime.bigint()

        if (req.file) {
            const parsed = await (
                new pdfParse.PDFParse(
                    Uint8Array.from(req.file.buffer)
                )
            ).getText()

            resumeText = parsed.text
        }

        const pdfEnd = process.hrtime.bigint()

        const pdfTimeMs =
            Number(pdfEnd - pdfStart) / 1_000_000

        console.log(
            `PDF parsing: ${pdfTimeMs.toFixed(2)}ms`
        )

        // =========================================================
        // 2. AI GENERATION
        // =========================================================

        const aiStart = process.hrtime.bigint()

        const interViewReportByAi =
            await generateInterviewReport({
                resume: resumeText,
                selfDescription: selfDescription || "",
                jobDescription
            })

        const aiEnd = process.hrtime.bigint()

        const aiTimeMs =
            Number(aiEnd - aiStart) / 1_000_000

        console.log(
            `AI generation: ${aiTimeMs.toFixed(2)}ms`
        )

        // =========================================================
        // 3. MONGODB SAVE
        // =========================================================

        const dbStart = process.hrtime.bigint()

        const interviewReport =
            await interviewReportModel.create({
                user: req.user.id,
                resume: resumeText,
                selfDescription: selfDescription || "",
                jobDescription,
                ...interViewReportByAi
            })

        const dbEnd = process.hrtime.bigint()

        const dbTimeMs =
            Number(dbEnd - dbStart) / 1_000_000

        console.log(
            `MongoDB save: ${dbTimeMs.toFixed(2)}ms`
        )

        // =========================================================
        // RESPONSE
        // =========================================================

        res.status(201).json({
            message: "Interview report generated successfully.",
            interviewReport
        })

    } catch (err) {
        console.error(
            "Generate report error:",
            err
        )

        res.status(500).json({
            message:
                "Failed to generate interview report. Please try again."
        })
    }
}


/**
 * @description Get interview report by interviewId.
 */
async function getInterviewReportByIdController(req, res) {
    try {
        const { interviewId } = req.params

        const interviewReport =
            await interviewReportModel.findOne({
                _id: interviewId,
                user: req.user.id
            })

        if (!interviewReport) {
            return res.status(404).json({
                message: "Interview report not found."
            })
        }

        res.status(200).json({
            message: "Interview report fetched successfully.",
            interviewReport
        })

    } catch (err) {
        console.error(
            "Get report by ID error:",
            err
        )

        res.status(500).json({
            message: "Failed to fetch interview report."
        })
    }
}


/**
 * @description Get all interview reports of logged-in user.
 */
async function getAllInterviewReportsController(req, res) {
    try {
        const interviewReports =
            await interviewReportModel
                .find({
                    user: req.user.id
                })
                .sort({
                    createdAt: -1
                })
                .select(
                    "-resume " +
                    "-selfDescription " +
                    "-jobDescription " +
                    "-__v " +
                    "-technicalQuestions " +
                    "-behavioralQuestions " +
                    "-skillGaps " +
                    "-preparationPlan"
                )

        res.status(200).json({
            message:
                "Interview reports fetched successfully.",
            interviewReports
        })

    } catch (err) {
        console.error(
            "Get all reports error:",
            err
        )

        res.status(500).json({
            message:
                "Failed to fetch interview reports."
        })
    }
}


/**
 * @description Generate resume PDF based on interview report.
 */
async function generateResumePdfController(req, res) {
    try {
        const { interviewReportId } = req.params

        const interviewReport =
            await interviewReportModel.findOne({
                _id: interviewReportId,
                user: req.user.id
            })

        if (!interviewReport) {
            return res.status(404).json({
                message: "Interview report not found."
            })
        }

        const {
            resume,
            jobDescription,
            selfDescription
        } = interviewReport

        const pdfBuffer =
            await generateResumePdf({
                resume,
                jobDescription,
                selfDescription
            })

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition":
                `attachment; filename=resume_${interviewReportId}.pdf`
        })

        res.send(pdfBuffer)

    } catch (err) {
        console.error(
            "Generate PDF error:",
            err
        )

        res.status(500).json({
            message:
                "Failed to generate resume PDF."
        })
    }
}


module.exports = {
    generateInterViewReportController,
    getInterviewReportByIdController,
    getAllInterviewReportsController,
    generateResumePdfController
}