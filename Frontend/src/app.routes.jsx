import { createBrowserRouter } from "react-router"
import Login from "./pages/Login"
import Register from "./pages/Register"
import ProtectedRoute from "./components/ProtectedRoute"
import Home from "./pages/Home"
import Dashboard from "./pages/Dashboard"
import NewInterview from "./pages/NewInterview"
import InterviewReport from "./pages/InterviewReport"

export const router = createBrowserRouter([
    {
        path: "/",
        element: <Home />
    },
    {
        path: "/login",
        element: <Login />
    },
    {
        path: "/register",
        element: <Register />
    },
    {
        path: "/dashboard",
        element: (
            <ProtectedRoute>
                <Dashboard />
            </ProtectedRoute>
        )
    },
    {
        path: "/interview/new",
        element: (
            <ProtectedRoute>
                <NewInterview />
            </ProtectedRoute>
        )
    },
    {
        path: "/interview/report/:interviewId",
        element: (
            <ProtectedRoute>
                <InterviewReport />
            </ProtectedRoute>
        )
    },
    // Alias route for backward compatibility
    {
        path: "/interview/:interviewId",
        element: (
            <ProtectedRoute>
                <InterviewReport />
            </ProtectedRoute>
        )
    }
])