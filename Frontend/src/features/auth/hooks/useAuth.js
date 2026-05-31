import { useContext, useEffect } from "react";
import { AuthContext } from "../auth.context";
import { login, register, logout, getMe } from "../services/auth.api";

export const useAuth = () => {
    const context = useContext(AuthContext);
    const { user, setUser, loading, setLoading, error, setError } = context;

    const handleLogin = async ({ email, password }) => {
        setLoading(true);
        setError("");
        try {
            const data = await login({ email, password });
            if (data?.user) {
                setUser(data.user);
                return { success: true };
            }
            const msg = data?.message || "Invalid email or password.";
            setError(msg);
            return { success: false, message: msg };
        } catch (err) {
            const msg = err?.response?.data?.message || "Login failed. Please try again.";
            setError(msg);
            return { success: false, message: msg };
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async ({ username, email, password }) => {
        setLoading(true);
        setError("");
        try {
            const data = await register({ username, email, password });
            if (data?.user) {
                setUser(data.user);
                return { success: true };
            }
            const msg = data?.message || "Registration failed.";
            setError(msg);
            return { success: false, message: msg };
        } catch (err) {
            const msg = err?.response?.data?.message || "Registration failed. Please try again.";
            setError(msg);
            return { success: false, message: msg };
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        setLoading(true);
        try {
            await logout();
            setUser(null);
        } catch (err) {
            console.error("Logout error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const getAndSetUser = async () => {
            try {
                const data = await getMe();
                if (data?.user) {
                    setUser(data.user);
                }
            } catch (err) {
                // Not logged in — expected
            } finally {
                setLoading(false);
            }
        };
        getAndSetUser();
    }, []);

    return { user, loading, error, handleRegister, handleLogin, handleLogout };
};
