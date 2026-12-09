
import { useEffect, useState } from "react";
import {
  Layers,
  Package,
  Users,
  ShoppingBag,
  TrendingUp,
  FolderOpen,
  ArrowUpRight,
  Store,
  Activity
} from "lucide-react";
import api from "../api/axiosInstance";

function Dashboard() {

  const [totalCategories, setTotalCategories] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const fetchDashboardData = async () => {
      try {

        // Fetch Categories
        const categoryResponse = await api.get("/categories");

        if (categoryResponse.data.success) {
          setTotalCategories(
            categoryResponse.data.data.length
          );
        }

        // Fetch Products
        const productResponse = await api.get("/products");

        if (productResponse.data.success) {
          setTotalProducts(
            productResponse.data.data.length
          );
        }

        // Fetch Customers
        const customerResponse = await api.get("/users?limit=1");

        if (customerResponse.data.success) {
          setTotalCustomers(
            customerResponse.data.totalCustomers || 0
          );
        }

      } catch (error) {
        console.log("Dashboard Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();

  }, []);

  const cards = [
    {
      title: "Total Categories",
      value: totalCategories,
      icon: Layers,
      color: "text-teal-600",
      bg: "bg-teal-50",
      description: "Available categories",
      accent: "bg-teal-500"
    },
    {
      title: "Total Products",
      value: totalProducts,
      icon: Package,
      color: "text-blue-600",
      bg: "bg-blue-50",
      description: "Products in your store",
      accent: "bg-blue-500"
    },
    {
      title: "Total Customers",
      value: totalCustomers,
      icon: Users,
      color: "text-purple-600",
      bg: "bg-purple-50",
      description: "Registered customers",
      accent: "bg-purple-500"
    },
    {
      title: "Total Orders",
      value: "—",
      icon: ShoppingBag,
      color: "text-orange-600",
      bg: "bg-orange-50",
      description: "Orders API not connected",
      accent: "bg-orange-500"
    }
  ];

  const chartData = [
    {
      name: "Categories",
      value: totalCategories,
      color: "bg-teal-500"
    },
    {
      name: "Products",
      value: totalProducts,
      color: "bg-blue-500"
    },
    {
      name: "Customers",
      value: totalCustomers,
      color: "bg-purple-500"
    }
  ];

  const maxValue = Math.max(
    totalCategories,
    totalProducts,
    totalCustomers,
    1
  );

  return (
    <div className="space-y-8">

      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-[#203b32] min-h-[245px] shadow-xl group">

        <img
          src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&q=85"
          alt="Shop interior"
          className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:scale-105 transition-transform duration-700"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#142d25] via-[#203b32]/90 to-transparent"></div>

        <div className="relative z-10 p-8 md:p-10 flex items-center justify-between">

          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2 text-xs text-white mb-5 backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
              SHOPADMIN DASHBOARD
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-white leading-tight">
              Dashboard Overview
            </h1>

            <p className="text-gray-300 mt-3 text-sm md:text-base">
              Welcome back! Here's what's happening with your store today.
            </p>

            <div className="flex items-center gap-2 mt-6 text-[#e6b994] text-sm font-semibold">
              <Store size={18} />
              Manage your store with ease
              <ArrowUpRight size={17} />
            </div>
          </div>

          <div className="hidden lg:flex w-32 h-32 rounded-full bg-white/10 border border-white/20 items-center justify-center backdrop-blur-md">
            <ShoppingBag size={58} className="text-[#e6b994]" />
          </div>

        </div>
      </div>

      {/* Section Heading */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#203b32]">
            Store Statistics
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            A quick overview of your store performance.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white border border-gray-100 px-4 py-3 rounded-xl shadow-sm">
          <Activity size={18} className="text-teal-600" />
          <span className="text-sm font-semibold text-gray-600">
            Live Data
          </span>
        </div>
      </div>

      {/* Statistic Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="relative overflow-hidden bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300 group"
            >

              <div className={`absolute top-0 left-0 w-full h-1 ${card.accent}`}></div>

              <div className="flex items-center justify-between">

                <div className={`${card.bg} ${card.color} p-4 rounded-2xl group-hover:scale-110 transition-transform duration-300`}>
                  <Icon size={25} />
                </div>

                <div className="bg-gray-50 p-2 rounded-lg text-gray-400 group-hover:text-[#203b32] transition">
                  <ArrowUpRight size={18} />
                </div>

              </div>

              <p className="text-gray-500 text-sm mt-6 font-medium">
                {card.title}
              </p>

              <h2 className="text-3xl font-bold text-[#203b32] mt-2">
                {loading ? "..." : card.value}
              </h2>

              <p className="text-xs text-gray-400 mt-2">
                {card.description}
              </p>

            </div>
          );
        })}

      </div>

      {/* Graph and Summary */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Bar Graph */}
        <div className="xl:col-span-2 bg-white rounded-3xl p-7 border border-gray-100 shadow-sm hover:shadow-md transition duration-300">

          <div className="flex items-center justify-between mb-9">
            <div>
              <h2 className="text-xl font-bold text-[#203b32]">
                Store Data Overview
              </h2>

              <p className="text-sm text-gray-400 mt-2">
                Comparison of your current database records
              </p>
            </div>

            <div className="bg-[#e8f4ee] p-3 rounded-xl">
              <TrendingUp size={23} className="text-[#397b5d]" />
            </div>
          </div>

          <div className="space-y-8">

            {chartData.map((item) => {

              const percentage = (item.value / maxValue) * 100;

              return (
                <div key={item.name}>

                  <div className="flex justify-between mb-3">
                    <span className="text-sm font-semibold text-gray-600">
                      {item.name}
                    </span>

                    <span className="text-sm font-bold text-[#203b32]">
                      {loading ? "..." : item.value}
                    </span>
                  </div>

                  <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">

                    <div
                      className={`${item.color} h-full rounded-full transition-all duration-1000 ease-out`}
                      style={{
                        width: loading ? "0%" : `${percentage}%`
                      }}
                    />

                  </div>

                </div>
              );
            })}

          </div>

          <div className="flex flex-wrap gap-6 mt-10 pt-6 border-t border-gray-100">

            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-teal-500"></span>
              <span className="text-xs text-gray-500">Categories</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-blue-500"></span>
              <span className="text-xs text-gray-500">Products</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-purple-500"></span>
              <span className="text-xs text-gray-500">Customers</span>
            </div>

          </div>

        </div>

        {/* Quick Summary */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#203b32] to-[#315b49] rounded-3xl p-7 text-white shadow-lg">

          <div className="absolute -right-12 -top-12 w-40 h-40 rounded-full bg-white/5"></div>
          <div className="absolute -right-8 bottom-10 w-28 h-28 rounded-full bg-white/5"></div>

          <div className="relative z-10">

            <div className="bg-white/10 w-14 h-14 rounded-2xl flex items-center justify-center mb-6">
              <FolderOpen size={27} className="text-[#e6b994]" />
            </div>

            <h2 className="text-xl font-bold">
              Store Summary
            </h2>

            <p className="text-gray-300 text-sm mt-2">
              Your current store information at a glance.
            </p>

            <div className="mt-9 space-y-5">

              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <span className="text-gray-300 text-sm">
                  Categories
                </span>

                <span className="font-bold text-xl">
                  {loading ? "..." : totalCategories}
                </span>
              </div>

              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <span className="text-gray-300 text-sm">
                  Products
                </span>

                <span className="font-bold text-xl">
                  {loading ? "..." : totalProducts}
                </span>
              </div>

              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <span className="text-gray-300 text-sm">
                  Customers
                </span>

                <span className="font-bold text-xl">
                  {loading ? "..." : totalCustomers}
                </span>
              </div>

            </div>

            <div className="mt-8 bg-white/10 border border-white/10 rounded-2xl p-4 backdrop-blur-sm">
              <p className="text-sm text-gray-300">
                Dashboard Status
              </p>

              <div className="flex items-center gap-2 mt-3">
                <span className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse"></span>
                <span className="font-semibold text-sm">
                  {loading ? "Loading data..." : "Connected to database"}
                </span>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Bottom Information */}
      <div className="relative overflow-hidden bg-white rounded-3xl p-7 border border-gray-100 shadow-sm flex items-center justify-between gap-5 flex-wrap hover:shadow-md transition">

        <div className="flex items-center gap-4">
          <div className="bg-[#e8f4ee] text-[#397b5d] p-4 rounded-2xl">
            <Layers size={25} />
          </div>

          <div>
            <h3 className="font-bold text-[#203b32] text-lg">
              Manage Your Store
            </h3>

            <p className="text-sm text-gray-500 mt-1">
              Use the sidebar to manage your categories and products.
            </p>
          </div>
        </div>

        <div className="text-[#397b5d]">
          <TrendingUp size={28} />
        </div>

      </div>

    </div>
  );
}

export default Dashboard;
