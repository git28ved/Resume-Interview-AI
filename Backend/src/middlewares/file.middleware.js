const multer = require("multer")
const path = require("path")
const fs = require("fs")
const crypto = require("crypto")


// =========================================================
// UPLOAD DIRECTORY
// =========================================================

const uploadDirectory = path.join(
    process.cwd(),
    "uploads"
)


// Create uploads directory if it doesn't exist
if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, {
        recursive: true
    })
}


// =========================================================
// STORAGE
// =========================================================

const storage = multer.diskStorage({

    destination: function (req, file, cb) {

        cb(null, uploadDirectory)
    },

    filename: function (req, file, cb) {

        const uniqueName =
            `${Date.now()}-${crypto.randomUUID()}${path.extname(file.originalname)}`

        cb(null, uniqueName)
    }
})


// =========================================================
// FILE FILTER
// =========================================================

const fileFilter = (req, file, cb) => {

    if (file.mimetype !== "application/pdf") {

        return cb(
            new Error("Only PDF files are allowed.")
        )
    }

    cb(null, true)
}


// =========================================================
// MULTER
// =========================================================

const upload = multer({

    storage,

    limits: {
        fileSize: 3 * 1024 * 1024
    },

    fileFilter
})


module.exports = upload