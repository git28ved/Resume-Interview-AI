import React from "react"
import { useInterview } from "../features/interview/interview.context"

import InterviewForm from "../features/interview/interview.form"
import InterviewProcessing from "../features/interview/interview.processing"
import Interview from "../features/interview/pages/Interview"

const NewInterview = () => {
    const { loading, report } = useInterview()

    if (report) {
        return <Interview />
    }

    if (loading) {
        return <InterviewProcessing />
    }

    return <InterviewForm />
}

export default NewInterview
