require("dotenv").config()

const { Worker } = require("bullmq")
const fs = require("fs/promises")
const pdfParse = require("pdf-parse")

const redisConnection = require("../config/redis")
const connectToDB = require("../config/database")

const {
    generateInterviewReport
} = require("../services/ai.service")

const interviewReportModel =
    require("../models/interviewReport.model")


async function startWorker() {

    // =========================================================
    // 1. CONNECT TO MONGODB
    // =========================================================

    await connectToDB()

    console.log("Worker MongoDB connection established")


    // =========================================================
    // 2. CREATE BULLMQ WORKER
    // =========================================================

    const interviewWorker = new Worker(

        "interview-processing",

        async (job) => {

            console.log(
                `Starting interview job: ${job.id}`
            )

            const {
                userId,
                filePath,
                selfDescription,
                jobDescription
            } = job.data


            try {

                // =================================================
                // 3. PDF PARSING
                // =================================================

                let resumeText = ""

                const pdfStart =
                    process.hrtime.bigint()


                if (filePath) {

                    const fileBuffer =
                        await fs.readFile(filePath)


                    const parsed =
                        await (
                            new pdfParse.PDFParse(
                                Uint8Array.from(fileBuffer)
                            )
                        ).getText()


                    resumeText = parsed.text
                }


                const pdfEnd =
                    process.hrtime.bigint()


                const pdfTimeMs =
                    Number(
                        pdfEnd - pdfStart
                    ) / 1_000_000


                console.log(
                    `Job ${job.id} - PDF parsing: ${pdfTimeMs.toFixed(2)}ms`
                )


                // =================================================
                // 4. AI GENERATION
                // =================================================

                const aiStart =
                    process.hrtime.bigint()


                const interviewReportByAi =
                    await generateInterviewReport({

                        resume: resumeText,

                        selfDescription:
                            selfDescription || "",

                        jobDescription
                    })


                const aiEnd =
                    process.hrtime.bigint()


                const aiTimeMs =
                    Number(
                        aiEnd - aiStart
                    ) / 1_000_000


                console.log(
                    `Job ${job.id} - AI generation: ${aiTimeMs.toFixed(2)}ms`
                )


                // =================================================
                // 5. MONGODB SAVE
                // =================================================

                const dbStart =
                    process.hrtime.bigint()


                const interviewReport =
                    await interviewReportModel.create({

                        user: userId,

                        resume: resumeText,

                        selfDescription:
                            selfDescription || "",

                        jobDescription,

                        ...interviewReportByAi
                    })


                const dbEnd =
                    process.hrtime.bigint()


                const dbTimeMs =
                    Number(
                        dbEnd - dbStart
                    ) / 1_000_000


                console.log(
                    `Job ${job.id} - MongoDB save: ${dbTimeMs.toFixed(2)}ms`
                )


                // =================================================
                // 6. DELETE TEMPORARY FILE AFTER SUCCESS
                // =================================================

                if (filePath) {

                    try {

                        await fs.unlink(filePath)

                        console.log(
                            `Job ${job.id} - Temporary file deleted`
                        )

                    } catch (cleanupError) {

                        // File may already be deleted
                        if (
                            cleanupError.code !== "ENOENT"
                        ) {

                            console.error(
                                `Job ${job.id} - File cleanup failed:`,
                                cleanupError
                            )
                        }
                    }
                }


                // =================================================
                // 7. JOB COMPLETED
                // =================================================

                console.log(
                    `Interview job ${job.id} completed`
                )


                return {

                    reportId:
                        interviewReport._id.toString(),

                    status:
                        "completed"
                }

            } catch (error) {

                console.error(
                    `Interview job ${job.id} failed:`,
                    error
                )


                // =================================================
                // 8. CLEANUP ONLY ON FINAL ATTEMPT
                // =================================================

                const maxAttempts =
                    job.opts.attempts || 1

                const currentAttempt =
                    job.attemptsMade + 1

                const isLastAttempt =
                    currentAttempt >= maxAttempts


                console.log(
                    `Job ${job.id} attempt ${currentAttempt}/${maxAttempts}`
                )


                if (
                    filePath &&
                    isLastAttempt
                ) {

                    try {

                        await fs.unlink(filePath)

                        console.log(
                            `Job ${job.id} - Temporary file deleted after final failure`
                        )

                    } catch (cleanupError) {

                        if (
                            cleanupError.code !== "ENOENT"
                        ) {

                            console.error(
                                `Job ${job.id} - Failed to delete temporary file:`,
                                cleanupError
                            )
                        }
                    }
                }


                // Let BullMQ handle retry
                throw error
            }
        },

        {
            connection: redisConnection,

            concurrency: 2
        }
    )


    // =========================================================
    // 9. WORKER EVENTS
    // =========================================================

    interviewWorker.on(
        "completed",
        (job, result) => {

            console.log(
                `Job ${job.id} completed successfully`,
                result
            )
        }
    )


    interviewWorker.on(
        "failed",
        (job, error) => {

            console.error(
                `Job ${job?.id} failed permanently:`,
                error.message
            )
        }
    )


    interviewWorker.on(
        "error",
        (error) => {

            console.error(
                "Interview worker error:",
                error
            )
        }
    )


    console.log(
        "Interview worker started"
    )
}


// =============================================================
// 10. START WORKER
// =============================================================

startWorker().catch((error) => {

    console.error(
        "Worker failed to start:",
        error
    )

    process.exit(1)
})