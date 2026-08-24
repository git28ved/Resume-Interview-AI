const interviewQueue = require("../queue/interview.queue")

const interviewReportModel =
    require("../models/interviewReport.model")

/**
 * @description
 * Add a new interview report generation job to BullMQ.
 *
 * The API does NOT call Gemini directly anymore.
 * It creates a background job and returns immediately.
 */
async function generateInterViewReportController(req, res) {

    try {

        const {
            selfDescription,
            jobDescription
        } = req.body


        // =========================================================
        // 1. VALIDATION
        // =========================================================

        if (!jobDescription || !jobDescription.trim()) {

            return res.status(400).json({
                message: "Job description is required."
            })
        }


        if (
            !req.file &&
            (!selfDescription || !selfDescription.trim())
        ) {

            return res.status(400).json({
                message:
                    "Either a resume or self description is required."
            })
        }


        // =========================================================
        // 2. CREATE BACKGROUND JOB
        // =========================================================

        const job = await interviewQueue.add(
            "generate-interview-report",
            {
                userId: req.user.id,

                // multer diskStorage gives us the file path
                filePath: req.file
                    ? req.file.path
                    : null,

                selfDescription:
                    selfDescription || "",

                jobDescription
            },
            {
                attempts: 3,

                backoff: {
                    type: "exponential",
                    delay: 2000
                },

                removeOnComplete: 100,
                removeOnFail: 100
            }
        )


        // =========================================================
        // 3. RETURN IMMEDIATELY
        // =========================================================

        return res.status(202).json({

            message:
                "Interview report generation started.",

            jobId: job.id,

            status: "queued"
        })

    } catch (error) {

        console.error(
            "Queue interview report error:",
            error
        )

        return res.status(500).json({

            message:
                "Failed to start interview report generation."
        })
    }
}


/**
 * @description
 * Get a single interview report belonging to
 * the currently authenticated user.
 */
async function getInterviewReportByIdController(
    req,
    res
) {

    try {

        const {
            interviewId
        } = req.params


        const interviewReport =
            await interviewReportModel.findOne({

                _id: interviewId,

                user: req.user.id
            })


        if (!interviewReport) {

            return res.status(404).json({

                message:
                    "Interview report not found."
            })
        }


        return res.status(200).json({

            message:
                "Interview report fetched successfully.",

            interviewReport
        })

    } catch (error) {

        console.error(
            "Get report by ID error:",
            error
        )

        return res.status(500).json({

            message:
                "Failed to fetch interview report."
        })
    }
}


/**
 * @description
 * Get all interview reports belonging to
 * the currently authenticated user.
 */
async function getAllInterviewReportsController(
    req,
    res
) {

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


        return res.status(200).json({

            message:
                "Interview reports fetched successfully.",

            interviewReports
        })

    } catch (error) {

        console.error(
            "Get all reports error:",
            error
        )

        return res.status(500).json({

            message:
                "Failed to fetch interview reports."
        })
    }
}


/**
 * @description
 * Generate an ATS-friendly resume PDF
 * from an existing interview report.
 */
async function generateResumePdfController(
    req,
    res
) {

    try {

        const {
            interviewReportId
        } = req.params


        const interviewReport =
            await interviewReportModel.findOne({

                _id: interviewReportId,

                user: req.user.id
            })


        if (!interviewReport) {

            return res.status(404).json({

                message:
                    "Interview report not found."
            })
        }


        const {
            resume,
            jobDescription,
            selfDescription
        } = interviewReport


        const {
            generateResumePdf
        } = require("../services/ai.service")


        const pdfBuffer =
            await generateResumePdf({

                resume,

                jobDescription,

                selfDescription
            })


        res.set({

            "Content-Type":
                "application/pdf",

            "Content-Disposition":
                `attachment; filename=resume_${interviewReportId}.pdf`
        })


        return res.send(pdfBuffer)

    } catch (error) {

        console.error(
            "Generate PDF error:",
            error
        )

        return res.status(500).json({

            message:
                "Failed to generate resume PDF."
        })
    }
}

async function getInterviewJobStatusController(req, res) {
    try {

        const { jobId } = req.params

        const job = await interviewQueue.getJob(jobId)

        if (!job) {
            return res.status(404).json({
                message: "Interview job not found."
            })
        }

        let status = "unknown"

        if (await job.isCompleted()) {
            status = "completed"
        } else if (await job.isFailed()) {
            status = "failed"
        } else if (await job.isActive()) {
            status = "processing"
        } else if (await job.isWaiting()) {
            status = "queued"
        }

        const result = job.returnvalue || null

        res.status(200).json({
            jobId: job.id,
            status,
            result
        })

    } catch (error) {

        console.error(
            "Get interview job status error:",
            error
        )

        res.status(500).json({
            message: "Failed to get interview job status."
        })
    }
}


/**
 * Export controllers
 */
module.exports = {

    generateInterViewReportController,

    getInterviewReportByIdController,

    getAllInterviewReportsController,

    generateResumePdfController,

    getInterviewJobStatusController
}