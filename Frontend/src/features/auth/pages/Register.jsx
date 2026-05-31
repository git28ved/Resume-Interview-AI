import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router'
import "../auth.form.scss"
import { useAuth } from '../hooks/useAuth'

const Register = () => {
    const navigate = useNavigate()
    const { loading, handleRegister } = useAuth()

    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [formError, setFormError] = useState("")
    const [submitting, setSubmitting] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setFormError("")

        if (!username.trim() || !email.trim() || !password.trim()) {
            setFormError("Please fill in all fields.")
            return
        }

        if (password.length < 6) {
            setFormError("Password must be at least 6 characters.")
            return
        }

        setSubmitting(true)
        const result = await handleRegister({ username, email, password })
        setSubmitting(false)

        if (result.success) {
            navigate("/")
        } else {
            setFormError(result.message || "Registration failed. Please try again.")
        }
    }

    if (loading) {
        return (
            <main>
                <div className="form-container">
                    <div className="skeleton skeleton--title" />
                    <div className="skeleton skeleton--input" />
                    <div className="skeleton skeleton--input" />
                    <div className="skeleton skeleton--input" />
                    <div className="skeleton skeleton--btn" />
                </div>
            </main>
        )
    }

    return (
        <main>
            <div className="form-container">
                <div className="form-header">
                    <h1>Create account</h1>
                    <p className="form-subtitle">Start preparing smarter with Interview AI</p>
                </div>

                <form onSubmit={handleSubmit} noValidate>
                    <div className="input-group">
                        <label htmlFor="username">Username</label>
                        <input
                            onChange={(e) => setUsername(e.target.value)}
                            value={username}
                            type="text"
                            id="username"
                            name="username"
                            placeholder="Enter username"
                            autoComplete="username"
                            disabled={submitting}
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="email">Email</label>
                        <input
                            onChange={(e) => setEmail(e.target.value)}
                            value={email}
                            type="email"
                            id="email"
                            name="email"
                            placeholder="Enter email address"
                            autoComplete="email"
                            disabled={submitting}
                        />
                    </div>

                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <input
                            onChange={(e) => setPassword(e.target.value)}
                            value={password}
                            type="password"
                            id="password"
                            name="password"
                            placeholder="Minimum 6 characters"
                            autoComplete="new-password"
                            disabled={submitting}
                        />
                    </div>

                    {formError && (
                        <div className="form-error" role="alert">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                            {formError}
                        </div>
                    )}

                    <button
                        className="button primary-button"
                        type="submit"
                        disabled={submitting}
                    >
                        {submitting ? "Creating account..." : "Register"}
                    </button>
                </form>

                <p>Already have an account? <Link to="/login">Login</Link></p>
            </div>
        </main>
    )
}

export default Register
