
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import api from '../api/axiosInstance'
import useAuth from '../hooks/useAuth'

export default function Auth() {

  const navigate = useNavigate();
  const { setUser } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      toast.error("Please enter email and password");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post('/users/login', formData);
      console.log("Login User:", response.data.data);
      console.log("User Role:", response.data.data.role);

      if (response.data.success) {

        const loggedInUser = response.data.data;

        setUser(loggedInUser);

        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('user', JSON.stringify(loggedInUser));

        toast.success("Login successful!");

        navigate('/admin/dashboard', { replace: true });

      } else {
        toast.error(response.data.message || "Login failed");
      }

    } catch (error) {
      toast.error(
        error.response?.data?.message || "Something went wrong"
      );
      console.error("Login Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-5">

      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">

        <div className="text-center mb-8">

          <div className="w-16 h-16 bg-[#009b8c] rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-3xl font-bold">A</span>
          </div>

          <h1 className="text-3xl font-bold text-gray-800">
            Admin Login
          </h1>

          <p className="text-gray-500 mt-2">
            Welcome back! Please login to continue.
          </p>

        </div>

        <form onSubmit={handleLogin}>

          <div className="mb-5">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Email Address
            </label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#009b8c] focus:ring-2 focus:ring-[#009b8c]/20"
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Password
            </label>

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:border-[#009b8c] focus:ring-2 focus:ring-[#009b8c]/20"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#009b8c] hover:bg-[#008477] text-white font-semibold py-3 rounded-lg transition disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        <p className="text-center text-gray-400 text-sm mt-7">
          Admin Panel © 2026
        </p>

      </div>

    </div>
  )
}
