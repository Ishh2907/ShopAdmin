
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import api from '../api/axiosInstance'
import useAuth from '../hooks/useAuth'
import { ShoppingBag, Store, ShieldCheck, ArrowRight } from 'lucide-react'

export default function Auth() {

  const navigate = useNavigate();
  const { setUser } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [rememberMe, setRememberMe] = useState(false);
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

      const response = await api.post('/users/login', {
        ...formData,
        rememberMe
      });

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
    <div className="min-h-screen bg-[#f8f5ed] flex items-center justify-center p-4 md:p-8">

      <div className="w-full max-w-6xl min-h-[650px] bg-white rounded-[28px] shadow-2xl shadow-[#203b32]/10 overflow-hidden grid grid-cols-1 lg:grid-cols-2">

        {/* LEFT SIDE - BRANDING */}

        <div className="relative min-h-[350px] lg:min-h-full bg-[#203b32] overflow-hidden">

          {/* Background Image */}
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&q=85"
            alt="Premium retail store interior"
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />

          {/* Green Overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#203b32]/95 via-[#203b32]/75 to-[#345747]/60" />

          {/* Decorative Circles */}
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full border border-white/10" />
          <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full border border-white/10" />
          <div className="absolute -bottom-28 -left-20 w-80 h-80 rounded-full bg-[#608d75]/20 blur-2xl" />

          <div className="relative z-10 h-full min-h-[350px] lg:min-h-[650px] flex flex-col justify-between p-7 md:p-10 lg:p-12">

            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-[#f8f5ed] rounded-2xl flex items-center justify-center shadow-lg">
                <ShoppingBag size={27} className="text-[#203b32]" />
              </div>

              <div>
                <h1 className="text-2xl font-bold text-white tracking-wide">
                  Shop<span className="text-[#d59b76]">Admin</span>
                </h1>
                <p className="text-xs text-white/60 tracking-[0.2em] uppercase">
                  Store Management
                </p>
              </div>
            </div>

            {/* Main Content */}
            <div className="max-w-md py-12 lg:py-0">

              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2 mb-6">
                <Store size={15} className="text-[#d59b76]" />
                <span className="text-xs text-white/90 tracking-wide">
                  YOUR STORE, YOUR CONTROL
                </span>
              </div>

              <h2 className="text-4xl md:text-5xl font-bold text-white leading-tight">
                Manage your
                <span className="block text-[#d59b76] mt-2">
                  store smarter.
                </span>
              </h2>

              <p className="text-white/70 text-sm md:text-base leading-7 mt-6 max-w-sm">
                Everything you need to manage products, categories and customers, all in one place.
              </p>

              {/* Feature Highlights */}
              <div className="mt-9 space-y-4">

                <div className="flex items-center gap-3 text-white/90">
                  <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
                    <ShoppingBag size={17} className="text-[#d59b76]" />
                  </div>
                  <span className="text-sm">Effortless Store Management</span>
                </div>

                <div className="flex items-center gap-3 text-white/90">
                  <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
                    <ShieldCheck size={17} className="text-[#d59b76]" />
                  </div>
                  <span className="text-sm">Secure Admin Access</span>
                </div>

              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-white/15 pt-5">
              <p className="text-xs text-white/50">
                ShopAdmin © 2026
              </p>

              <p className="text-xs text-white/50">
                Manage. Grow. Succeed.
              </p>
            </div>

          </div>
        </div>


        {/* RIGHT SIDE - LOGIN FORM */}

        <div className="flex items-center justify-center p-7 md:p-12 lg:p-14 bg-white">

          <div className="w-full max-w-md">

            <div className="mb-10">

              <div className="w-14 h-14 rounded-2xl bg-[#edf4ef] flex items-center justify-center mb-6">
                <ShieldCheck size={28} className="text-[#345747]" />
              </div>

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#608d75] mb-3">
                Welcome Back
              </p>

              <h2 className="text-3xl md:text-4xl font-bold text-[#203b32]">
                Admin Login
              </h2>

              <p className="text-gray-500 text-sm mt-3 leading-6">
                Sign in to access your dashboard and manage your store.
              </p>

            </div>


            {/* Login Form */}

            <form onSubmit={handleLogin}>

              <div className="mb-6">

                <label className="block text-sm font-semibold text-[#203b32] mb-2">
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  className="w-full bg-[#faf9f6] border border-[#e8e6de] rounded-xl px-4 py-3.5 text-sm text-[#203b32] outline-none transition-all duration-300 focus:border-[#608d75] focus:ring-4 focus:ring-[#608d75]/10 placeholder:text-gray-400"
                  required
                />

              </div>


              <div className="mb-5">

                <label className="block text-sm font-semibold text-[#203b32] mb-2">
                  Password
                </label>

                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="w-full bg-[#faf9f6] border border-[#e8e6de] rounded-xl px-4 py-3.5 text-sm text-[#203b32] outline-none transition-all duration-300 focus:border-[#608d75] focus:ring-4 focus:ring-[#608d75]/10 placeholder:text-gray-400"
                  required
                />

              </div>


              {/* Remember Me */}

              <div className="flex items-center mb-8">

                <input
                  type="checkbox"
                  id="rememberMe"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 accent-[#345747] cursor-pointer"
                />

                <label
                  htmlFor="rememberMe"
                  className="ml-2.5 text-sm text-gray-500 cursor-pointer select-none"
                >
                  Remember me
                </label>

              </div>


              {/* Login Button */}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#203b32] hover:bg-[#345747] text-white font-semibold py-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-3 shadow-lg shadow-[#203b32]/15 hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                {loading ? "Logging in..." : "Sign In"}

                {!loading && <ArrowRight size={18} />}
              </button>

            </form>


            {/* Bottom Note */}

            <div className="mt-10 pt-6 border-t border-[#eeeae1] text-center">

              <div className="flex items-center justify-center gap-2 text-[#608d75] mb-2">
                <ShieldCheck size={15} />
                <span className="text-xs font-medium">
                  Secure Administrator Login
                </span>
              </div>

              <p className="text-xs text-gray-400">
                ShopAdmin Admin Panel © 2026
              </p>

            </div>

          </div>

        </div>

      </div>

    </div>
  )
}
