import { createBrowserRouter, RouterProvider, Navigate, Outlet } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Chat from './pages/Chat'

function ProtectedRoute() {
    const { user } = useAuth()
    return user ? <Outlet /> : <Navigate to="/login" replace />
}

function PublicRoute() {
    const { user } = useAuth()
    return !user ? <Outlet /> : <Navigate to="/chat" replace />
}

function Root() {
    return (
        <AuthProvider>
            <Outlet />
        </AuthProvider>
    )
}

const router = createBrowserRouter([
    {
        path: '/',
        element: <Root />,
        children: [
            {
                element: <PublicRoute />,
                children: [
                    { path: 'login', element: <Login /> },
                    { path: 'register', element: <Register /> },
                ]
            },
            {
                element: <ProtectedRoute />,
                children: [
                    { path: 'chat', element: <Chat /> },
                ]
            },
            {
                path: '*',
                element: <Navigate to="/chat" replace />
            }
        ]
    }
])

export default function App() {
    return <RouterProvider router={router} />
}