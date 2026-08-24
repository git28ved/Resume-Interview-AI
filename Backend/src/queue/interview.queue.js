const { Queue } = require("bullmq")

const redisConnection =
    require("../config/redis")

const interviewQueue =
    new Queue(
        "interview-processing",
        {
            connection: redisConnection
        }
    )

module.exports = interviewQueue