# Interview AI Frontend

## Run

```bash
npm install
npm run dev
```

Set:

```env
VITE_API_URL=http://localhost:3000/api
```

The frontend is wired to the backend interview API:

- `POST /api/interview/` — enqueue interview generation
- `GET /api/interview/status/:jobId` — poll BullMQ job status
- `GET /api/interview/report/:interviewId` — fetch a report
- `GET /api/interview/` — fetch report history
- `POST /api/interview/resume/pdf/:interviewReportId` — generate resume PDF

The interview flow is:

`InterviewForm → BullMQ Processing UI → Report`

Authentication uses the backend's cookie/JWT flow, so requests are sent with credentials.
