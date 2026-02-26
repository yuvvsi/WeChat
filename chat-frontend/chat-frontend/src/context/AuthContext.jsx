import { createContext, useContext, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        const stored = localStorage.getItem('user')
        return stored ? JSON.parse(stored) : null
    })

    const [token, setToken] = useState(() => localStorage.getItem('token'))

    const login = async (username, password) => {
        const res = await api.post('/api/auth/login', { username, password })
        const { token, username: uname, email } = res.data
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify({ username: uname, email }))
        setToken(token)
        setUser({ username: uname, email })
        return res.data
    }

    const register = async (username, email, password) => {
        const res = await api.post('/api/auth/register', { username, email, password })
        const { token, username: uname, email: em } = res.data
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify({ username: uname, email: em }))
        setToken(token)
        setUser({ username: uname, email: em })
        return res.data
    }

    const logout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setToken(null)
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{ user, token, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)