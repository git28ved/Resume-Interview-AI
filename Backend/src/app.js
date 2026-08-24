const express = require("express")
const cookieParser = require("cookie-parser")
const cors = require("cors")

const requestLogger = require("./middlewares/requestLogger")
const interviewQueue = require("./queue/interview.queue")
const app = express()


// =========================================================
// MIDDLEWARE
// =========================================================

app.use(requestLogger)

app.use(express.json())

app.use(cookieParser())

app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://localhost:5174"
    ],
    credentials: true
}))


// =========================================================
// ROUTES
// =========================================================

const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")

app.use("/api/auth", authRouter)

app.use("/api/interview", interviewRouter)


// =========================================================
// TEST BULLMQ QUEUE
// =========================================================

app.post("/api/test-queue", async (req, res) => {

    try {

        const job = await interviewQueue.add(
            "test-job",
            {
                message: "Hello from Express",
                createdAt: new Date().toISOString()
            }
        )

        console.log(
            `Queue job created: ${job.id}`
        )

        return res.status(202).json({
            message: "Test job added successfully",
            jobId: job.id
        })

    } catch (error) {

        console.error(
            "Queue test error:",
            error
        )

        return res.status(500).json({
            message: "Failed to add test job"
        })
    }
})


module.exports = app