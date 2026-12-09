
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Layers,
  Package,
  Store,
  Search,
  LogOut,
  Users
} from "lucide-react";
import useAuth from '../hooks/useAuth'

function Layout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  console.log("Logged in user in Layout:", user);

 const menuItems = [
  {
    name: "Dashboard",
    path: "/admin/dashboard",
    icon: LayoutDashboard
  },
  {
    name: "Category",
    path: "/admin/category",
    icon: Layers
  },
  {
    name: "Products",
    path: "/admin/product",
    icon: Package
  },
  ...(user?.role === "superadmin" ? [
    {
      name: "Users",
      path: "/admin/users",
      icon: Users
    }
  ] : [])
];

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("adminName");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const adminName = user?.name || "Store Admin";

  const adminRole =
    user?.role === "admin"
      ? "Administrator"
      : user?.role === "superadmin"
        ? "Super Administrator"
        : "User";

  return (
    <div className="min-h-screen bg-[#f8f5ed] flex">

      {/* Sidebar */}
      <aside className="w-[285px] min-h-screen bg-[#203b32] text-white flex flex-col fixed left-0 top-0">

        {/* Logo */}
        <div className="flex items-center gap-3 px-7 py-5">
          <div className="bg-[#d59b76] p-3 rounded-xl">
            <Store size={25} />
          </div>

          <h1 className="text-2xl font-bold">
            Shop<span className="text-[#d59b76]">Admin</span>
          </h1>
        </div>

        {/* Menu */}
        <div className="mt-12 px-2">
          <p className="text-xs text-gray-400 font-semibold tracking-wider px-2 mb-6">
            MAIN MENU
          </p>

          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;

            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-5 px-5 py-4 mb-2 rounded-xl font-medium transition ${active
                    ? "bg-[#608d75] text-white shadow-md"
                    : "text-gray-300 hover:bg-[#345447]"
                  }`}
              >
                <Icon size={23} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>

        {/* Bottom */}
        <div className="mt-auto px-5 py-5 border-t border-gray-600">
          <p className="text-xs text-gray-400 mb-3">ADMIN PANEL</p>
          <p className="text-sm text-gray-300">ShopAdmin v1.0</p>
        </div>
      </aside>

      {/* Main Section */}
      <div className="ml-[285px] flex-1 min-w-0">

        {/* Topbar */}
        <header className="h-[82px] bg-white border-b border-gray-100 flex items-center justify-between px-9">

          <div>
            <h2 className="text-xl font-bold text-[#203047]">
              Welcome, {user?.name || "Admin"}!
            </h2>
            <p className="text-sm text-gray-400">
              Manage your store from here.
            </p>
          </div>

          <div className="flex items-center gap-7">

            <div className="flex items-center gap-3 bg-gray-50 px-4 py-3 rounded-lg border border-gray-100">
              <Search size={20} className="text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                className="bg-transparent outline-none w-40 text-sm"
              />
            </div>

            {/* Logged-in User Details */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#d5f8ef] text-[#008f83] flex items-center justify-center font-bold text-lg">
                {adminName.charAt(0).toUpperCase()}
              </div>

              <div>
                <p className="font-semibold text-[#203047]">
                  {adminName}
                </p>

                <p className="text-sm text-gray-400">
                  {user?.email || "No email"}
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-3 rounded-lg hover:bg-red-100"
            >
              <LogOut size={19} />
              Logout
            </button>

          </div>
        </header>

        {/* Page Content */}
        <main className="p-9">
          {children}
        </main>

      </div>
    </div>
  );
}

export default Layout;
