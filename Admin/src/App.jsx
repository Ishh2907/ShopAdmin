
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";

import Layout from "./components/Layout";
import Category from "./pages/Category";
import Dashboard from "./pages/Dashboard";
import Product from "./pages/Product";
import Auth from "./pages/Login";
import ProtectRoute from "./components/ProtectRoute";
import AuthProvider from "./context/Auth";
import Users from "./pages/Users";

function App() {

    return (
        <>
            <Toaster position="top-right" richColors />

            <AuthProvider>
                <BrowserRouter>
                    <Routes>

                        {/* Login Page */}
                        <Route
                            path="/login"
                            element={<Auth />}
                        />

                        {/* Default Route */}
                        <Route
                            path="/"
                            element={<Navigate to="/admin/dashboard" replace />}
                        />

                        {/* Admin Dashboard */}
                        <Route
                            path="/admin"
                            element={<Navigate to="/admin/dashboard" replace />}
                        />

                        {/* Protected Dashboard Routes */}
                        <Route
                            path="/admin/dashboard"
                            element={
                                <ProtectRoute>
                                    <Layout>
                                        <Dashboard />
                                    </Layout>
                                </ProtectRoute>
                            }
                        />

                        <Route
                            path="/admin/category"
                            element={
                                <ProtectRoute>
                                    <Layout>
                                        <Category />
                                    </Layout>
                                </ProtectRoute>
                            }
                        />

                        <Route
                            path="/admin/product"
                            element={
                                <ProtectRoute>
                                    <Layout>
                                        <Product />
                                    </Layout>
                                </ProtectRoute>
                            }
                        />

                        {/* Unknown Routes */}
                        <Route
                            path="*"
                            element={<Navigate to="/" replace />}
                        />

                         <Route
                        path="/admin/users"
                        element={
                            <ProtectRoute>
                                <Layout>
                                    <Users />
                                </Layout>
                            </ProtectRoute>
                        }
                    />

                    </Routes>

                   
                </BrowserRouter>
            </AuthProvider>
        </>
    );
}

export default App;
