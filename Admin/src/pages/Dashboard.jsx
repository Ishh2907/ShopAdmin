
import { useEffect, useState } from "react";
import { Layers, Package, Users, ShoppingBag } from "lucide-react";
import api from "../api/axiosInstance";

function Dashboard() {

  const [totalCategories, setTotalCategories] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalCustomers, setTotalCustomers] = useState(0);

  useEffect(() => {

    const fetchDashboardData = async () => {
      try {

        // Fetch Categories
        const categoryResponse = await api.get("/categories");

        if (categoryResponse.data.success) {
          setTotalCategories(categoryResponse.data.data.length);
        }

        // Fetch Products
        const productResponse = await api.get("/products");

        if (productResponse.data.success) {
          setTotalProducts(productResponse.data.data.length);
        }

        // Fetch Customers
        const customerResponse = await api.get("/users?limit=1");

        if (customerResponse.data.success) {
          setTotalCustomers(customerResponse.data.totalCustomers);
        }

      } catch (error) {
        console.log("Dashboard Error:", error);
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
      bg: "bg-teal-50"
    },
    {
      title: "Total Products",
      value: totalProducts,
      icon: Package,
      color: "text-blue-600",
      bg: "bg-blue-50"
    },
    {
      title: "Total Customers",
      value: "—",
      icon: Users,
      color: "text-purple-600",
      bg: "bg-purple-50"
    },
    {
      title: "Total Orders",
      value: "—",
      icon: ShoppingBag,
      color: "text-orange-600",
      bg: "bg-orange-50"
    }
  ];

  return (
    <div>

      <h1 className="text-4xl font-bold text-[#203047]">
        Dashboard Overview
      </h1>

      <p className="text-gray-500 mt-2 mb-8">
        Here's what's happening with your store.
      </p>

      <div className="grid grid-cols-2 gap-6">

        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="bg-white rounded-2xl p-7 border border-gray-100 shadow-sm flex items-center gap-6"
            >

              <div className={`${card.bg} ${card.color} p-5 rounded-xl`}>
                <Icon size={32} />
              </div>

              <div>
                <p className="text-gray-500">
                  {card.title}
                </p>

                <h2 className="text-3xl font-bold text-[#203047] mt-2">
                  {card.value}
                </h2>
              </div>

            </div>
          );
        })}

      </div>

    </div>
  );
}

export default Dashboard;
