
import React, { createContext, useState, useEffect } from 'react'
import api from '../api/axiosInstance'

export const AuthContext = createContext(null)

export default function AuthProvider({ children }) {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Fetch logged-in user
    async function fetchUser() {
        try {
            const response = await api.get("/users/auth/me");
            setUser(response.data.user || response.data);
        } catch (error) {
            console.error("Error fetching user:", error);
            setUser(null);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        const token = document.cookie
            .split('; ')
            .find(row => row.startsWith('token='));

        if (token) {
            fetchUser();
        } else {
            setLoading(false);
        }
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
                loading,
                fetchUser,
                isAuthenticated: Boolean(user)
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}
