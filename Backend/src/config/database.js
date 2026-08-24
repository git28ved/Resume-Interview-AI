const mongoose = require("mongoose")

async function connectToDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI)

        console.log("Connected to Database")

    } catch (error) {

        console.error("MongoDB connection failed:")
        console.error(error)

        throw error
    }
}

module.exports = connectToDB