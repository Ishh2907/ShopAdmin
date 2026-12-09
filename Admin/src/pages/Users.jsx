
import React, { useEffect, useState } from "react";
import api from "../api/axiosInstance";
import {
    Users as UsersIcon,
    ShieldCheck,
    UserCheck,
    User,
    RefreshCw,
    ChevronDown
} from "lucide-react";

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchUsers = async () => {
        try {
            const response = await api.get("/users");
            setUsers(response.data.data || []);
        } catch (error) {
            console.log("Error fetching users:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // CHANGE USER ROLE
    const changeRole = async (userId, newRole) => {
        try {
            const response = await api.patch(`/users/${userId}/role`, {
                role: newRole
            });

            if (response.data.success) {
                alert("User role updated successfully!");

                setUsers((prevUsers) =>
                    prevUsers.map((user) =>
                        user._id === userId
                            ? { ...user, role: newRole }
                            : user
                    )
                );
            }
        } catch (error) {
            console.log("Role update error:", error);
            alert(error.response?.data?.message || "Failed to update role");
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#f8f5ed] p-8 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-[#dce8df] border-t-[#345747] rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-sm text-gray-500">Loading users...</p>
                </div>
            </div>
        );
    }

    const totalAdmins = users.filter(
        (user) => user.role === "admin"
    ).length;

    const totalCustomers = users.filter(
        (user) => user.role === "user"
    ).length;

    const activeUsers = users.filter(
        (user) => user.status
    ).length;

    return (
        <div className="min-h-screen bg-[#f8f5ed] p-5 md:p-8">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-8">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#608d75] mb-2">
                        Dashboard / Users
                    </p>

                    <h1 className="text-3xl font-bold text-[#203b32]">
                        User Management
                    </h1>

                    <p className="text-sm text-gray-500 mt-2">
                        Manage users, administrators and account permissions.
                    </p>
                </div>

                <button
                    onClick={fetchUsers}
                    className="flex items-center justify-center gap-2 bg-[#203b32] text-white px-5 py-3 rounded-xl hover:bg-[#345747] transition-all duration-300 shadow-lg shadow-[#203b32]/15"
                >
                    <RefreshCw size={17} />
                    Refresh Users
                </button>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

                <div className="bg-white rounded-2xl p-5 border border-[#e9e5db] shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-[#608d75]" />

                    <div className="p-3 bg-[#edf4ef] text-[#345747] rounded-xl w-fit">
                        <UsersIcon size={23} />
                    </div>

                    <p className="text-sm text-gray-500 mt-5">
                        Total Users
                    </p>

                    <h2 className="text-3xl font-bold text-[#203b32] mt-1">
                        {users.length}
                    </h2>

                    <p className="text-xs text-gray-400 mt-2">
                        Registered accounts
                    </p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-[#e9e5db] shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-[#d59b76]" />

                    <div className="p-3 bg-orange-50 text-[#b77950] rounded-xl w-fit">
                        <ShieldCheck size={23} />
                    </div>

                    <p className="text-sm text-gray-500 mt-5">
                        Administrators
                    </p>

                    <h2 className="text-3xl font-bold text-[#203b32] mt-1">
                        {totalAdmins}
                    </h2>

                    <p className="text-xs text-gray-400 mt-2">
                        Admin accounts
                    </p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-[#e9e5db] shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-[#7899c2]" />

                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl w-fit">
                        <User size={23} />
                    </div>

                    <p className="text-sm text-gray-500 mt-5">
                        Customers
                    </p>

                    <h2 className="text-3xl font-bold text-[#203b32] mt-1">
                        {totalCustomers}
                    </h2>

                    <p className="text-xs text-gray-400 mt-2">
                        Regular user accounts
                    </p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-[#e9e5db] shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-green-500" />

                    <div className="p-3 bg-green-50 text-green-700 rounded-xl w-fit">
                        <UserCheck size={23} />
                    </div>

                    <p className="text-sm text-gray-500 mt-5">
                        Active Accounts
                    </p>

                    <h2 className="text-3xl font-bold text-[#203b32] mt-1">
                        {activeUsers}
                    </h2>

                    <p className="text-xs text-gray-400 mt-2">
                        Currently active
                    </p>
                </div>

            </div>

            {/* Users Table */}
            <div className="bg-white rounded-2xl border border-[#e9e5db] shadow-sm overflow-hidden">

                <div className="p-5 md:p-6 border-b border-[#eeeae1]">
                    <h2 className="text-xl font-bold text-[#203b32]">
                        All Registered Users
                    </h2>

                    <p className="text-sm text-gray-400 mt-1">
                        {users.length} accounts available
                    </p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">

                        <thead className="bg-[#f7f6f1] text-[#60746a] text-xs uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-4 font-semibold">User</th>
                                <th className="px-6 py-4 font-semibold">Email</th>
                                <th className="px-6 py-4 font-semibold">Phone</th>
                                <th className="px-6 py-4 font-semibold">Role</th>
                                <th className="px-6 py-4 font-semibold">Status</th>
                                <th className="px-6 py-4 font-semibold">Permissions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-[#f0ede6]">

                            {users.map((user) => (
                                <tr
                                    key={user._id}
                                    className="hover:bg-[#faf9f6] transition-colors duration-200"
                                >

                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3 min-w-44">
                                            <div className="w-11 h-11 rounded-xl bg-[#edf4ef] text-[#345747] flex items-center justify-center font-bold text-lg">
                                                {user.name?.charAt(0)?.toUpperCase() || "U"}
                                            </div>

                                            <div>
                                                <p className="font-semibold text-[#203b32] text-sm">
                                                    {user.name}
                                                </p>
                                                <p className="text-xs text-gray-400 mt-1">
                                                    User account
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-6 py-4 text-sm text-gray-600">
                                        {user.email}
                                    </td>

                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {user.phone || "N/A"}
                                    </td>

                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full capitalize ${
                                            user.role === "superadmin"
                                                ? "bg-purple-50 text-purple-700"
                                                : user.role === "admin"
                                                    ? "bg-[#edf4ef] text-[#345747]"
                                                    : "bg-blue-50 text-blue-700"
                                        }`}>
                                            {user.role === "superadmin" && (
                                                <ShieldCheck size={13} />
                                            )}
                                            {user.role}
                                        </span>
                                    </td>

                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full ${
                                            user.status
                                                ? "bg-green-50 text-green-700"
                                                : "bg-red-50 text-red-600"
                                        }`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${
                                                user.status ? "bg-green-500" : "bg-red-500"
                                            }`} />
                                            {user.status ? "Active" : "Inactive"}
                                        </span>
                                    </td>

                                    <td className="px-6 py-4">
                                        {user.role === "superadmin" ? (
                                            <span className="inline-flex items-center gap-2 text-xs font-semibold text-purple-700 bg-purple-50 px-3 py-2 rounded-xl">
                                                <ShieldCheck size={15} />
                                                Protected
                                            </span>
                                        ) : (
                                            <div className="relative w-32">
                                                <select
                                                    value={user.role}
                                                    onChange={(e) =>
                                                        changeRole(
                                                            user._id,
                                                            e.target.value
                                                        )
                                                    }
                                                    className="w-full appearance-none bg-[#faf9f6] border border-[#e9e5db] rounded-xl px-3 py-2.5 pr-8 text-sm text-[#203b32] font-medium outline-none focus:border-[#608d75] cursor-pointer transition"
                                                >
                                                    <option value="user">User</option>
                                                    <option value="admin">Admin</option>
                                                </select>

                                                <ChevronDown
                                                    size={15}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                                                />
                                            </div>
                                        )}
                                    </td>

                                </tr>
                            ))}

                            {users.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="py-16 text-center">
                                        <div className="w-16 h-16 bg-[#f4f3ed] rounded-2xl flex items-center justify-center mx-auto mb-4">
                                            <UsersIcon size={30} className="text-[#9eaa9f]" />
                                        </div>

                                        <p className="font-semibold text-[#203b32]">
                                            No users found
                                        </p>

                                        <p className="text-sm text-gray-400 mt-1">
                                            Registered users will appear here.
                                        </p>
                                    </td>
                                </tr>
                            )}

                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    );
};

export default Users;
