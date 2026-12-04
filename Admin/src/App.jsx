
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";

import Layout from "./components/Layout";
import Category from "./pages/Category";
import Dashboard from "./pages/Dashboard";
import Product from "./pages/Product";
import Auth from "./pages/Auth";

function App() {
  return (
    <>
      <Toaster position="top-right" richColors />

      <BrowserRouter>
        <Routes>

          <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />

          <Route
            path="/admin"
            element={<Navigate to="/admin/dashboard" replace />}
          />

          <Route
            path="/admin/dashboard"
            element={
              <Layout>
                <Dashboard />
              </Layout>
            }
          />

          <Route
            path="/admin/category"
            element={
              <Layout>
                <Category />
              </Layout>
            }
          />

          <Route
            path="/admin/product"
            element={
              <Layout>
                <Product />
              </Layout>
            }
          />

          <Route
            path="/auth"
            element={
              <Layout>
                <Auth />
              </Layout>
            }
          />

          <Route
            path="*"
            element={<Navigate to="/admin/dashboard" replace />}
          />

        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
