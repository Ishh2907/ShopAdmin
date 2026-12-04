
import { useEffect, useState } from "react";
import {
  Users,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Phone,
  Mail,
  MapPin,
  UserRound,
  ChevronLeft,
  ChevronRight,
  UserCheck
} from "lucide-react";

import api from "../api/axiosInstance";
import { toast } from "sonner";
import Swal from "sweetalert2";

function Customer() {

  const [customers, setCustomers] = useState([]);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [page, setPage] = useState(1);
  const [limit] = useState(5);
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editCustomer, setEditCustomer] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);


  // FETCH CUSTOMERS
  const fetchCustomers = async () => {
    try {
      const response = await api.get(
        `/users?page=${page}&limit=${limit}&search=${encodeURIComponent(search)}`
      );

      if (response.data.success) {
        setCustomers(response.data.data);
        setTotalCustomers(response.data.totalCustomers);
        setTotalPages(response.data.totalPages || 1);
      }

    } catch (error) {
      console.log("Customer Fetch Error:", error);
      toast.error("Failed to fetch customers");
    }
  };


  useEffect(() => {
    fetchCustomers();
  }, [page, search]);


  // HANDLE INPUT
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });
  };


  // RESET FORM
  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      city: "",
      password: ""
    });

    setEditCustomer(null);
  };


  // OPEN ADD MODAL
  const handleAdd = () => {
    resetForm();
    setShowModal(true);
  };


  // OPEN EDIT MODAL
  const handleEdit = (customer) => {
    setEditCustomer(customer);

    setFormData({
      name: customer.name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      city: customer.city || "",
      password: ""
    });

    setShowModal(true);
  };


  // ADD / UPDATE CUSTOMER
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const customerData = { ...formData };

      // Password is optional while editing
      if (editCustomer && !customerData.password) {
        delete customerData.password;
      }

      if (editCustomer) {
        await api.put(
          `/users/update/${editCustomer._id}`,
          customerData
        );

        toast.success("Customer updated successfully");

      } else {
        await api.post("/users/create", customerData);

        toast.success("Customer added successfully");
      }

      setShowModal(false);
      resetForm();
      fetchCustomers();

    } catch (error) {
      console.log("Customer Save Error:", error);

      toast.error(
        error.response?.data?.message || "Something went wrong"
      );

    } finally {
      setLoading(false);
    }
  };


  // DELETE CUSTOMER
  const handleDelete = async (id) => {

    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This customer will be permanently deleted!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#009b8c",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!"
    });

    if (result.isConfirmed) {
      try {
        await api.delete(`/users/delete/${id}`);

        toast.success("Customer deleted successfully");

        if (customers.length === 1 && page > 1) {
          setPage(page - 1);
        } else {
          fetchCustomers();
        }

      } catch (error) {
        console.log(error);
        toast.error("Failed to delete customer");
      }
    }
  };


  // ACTIVE / INACTIVE STATUS
  const handleStatusChange = async (customer) => {
    try {
      const response = await api.patch(
        `/users/status-update/${customer._id}`,
        {
          isActive: !customer.isActive
        }
      );

      if (response.data.success) {
        toast.success("Customer status updated");
        fetchCustomers();
      }

    } catch (error) {
      console.log("Status Error:", error);
      toast.error("Failed to update customer status");
    }
  };


  return (
    <div className="space-y-7">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

        <div>
          <h1 className="text-3xl font-bold text-[#203047]">
            Customer Management
          </h1>

          <p className="text-gray-500 mt-2">
            Manage your store customers and their details.
          </p>
        </div>

        <button
          onClick={handleAdd}
          className="flex items-center justify-center gap-2 bg-[#009b8c] hover:bg-[#008577] text-white px-5 py-3 rounded-xl font-medium shadow-sm transition"
        >
          <Plus size={20} />
          Add New Customer
        </button>

      </div>


      {/* STATISTICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex items-center gap-5">

          <div className="bg-teal-50 text-teal-600 p-4 rounded-xl">
            <Users size={30} />
          </div>

          <div>
            <p className="text-gray-500 text-sm">
              Total Customers
            </p>

            <h2 className="text-3xl font-bold text-[#203047] mt-1">
              {totalCustomers}
            </h2>
          </div>

        </div>


        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex items-center gap-5">

          <div className="bg-blue-50 text-blue-600 p-4 rounded-xl">
            <UserCheck size={30} />
          </div>

          <div>
            <p className="text-gray-500 text-sm">
              Active Customers
            </p>

            <h2 className="text-3xl font-bold text-[#203047] mt-1">
              {customers.filter((customer) => customer.isActive).length}
            </h2>
          </div>

        </div>

      </div>


      {/* CUSTOMER TABLE */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

        {/* SEARCH */}
        <div className="p-5 border-b border-gray-100">

          <div className="relative max-w-md">

            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search customers..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-teal-100 focus:border-[#009b8c]"
            />

          </div>

        </div>


        {/* TABLE */}
        <div className="overflow-x-auto">

          <table className="w-full text-left">

            <thead className="bg-gray-50 text-gray-500 text-sm">

              <tr>
                <th className="px-6 py-4 font-semibold">Customer</th>
                <th className="px-6 py-4 font-semibold">Contact</th>
                <th className="px-6 py-4 font-semibold">City</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold text-center">Actions</th>
              </tr>

            </thead>


            <tbody className="divide-y divide-gray-100">

              {customers.length > 0 ? (

                customers.map((customer) => (

                  <tr
                    key={customer._id}
                    className="hover:bg-gray-50 transition"
                  >

                    {/* CUSTOMER NAME */}
                    <td className="px-6 py-5">

                      <div className="flex items-center gap-3">

                        <div className="w-11 h-11 rounded-full bg-teal-50 text-teal-700 flex items-center justify-center font-bold text-lg">
                          {customer.name?.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <p className="font-semibold text-gray-800">
                            {customer.name}
                          </p>

                          <p className="text-xs text-gray-400 mt-1">
                            Customer
                          </p>
                        </div>

                      </div>

                    </td>


                    {/* CONTACT */}
                    <td className="px-6 py-5">

                      <div className="space-y-2">

                        <p className="flex items-center gap-2 text-sm text-gray-600">
                          <Mail size={15} className="text-gray-400" />
                          {customer.email}
                        </p>

                        <p className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone size={15} className="text-gray-400" />
                          {customer.phone}
                        </p>

                      </div>

                    </td>


                    {/* CITY */}
                    <td className="px-6 py-5">

                      <p className="flex items-center gap-2 text-sm text-gray-600">
                        <MapPin size={16} className="text-gray-400" />
                        {customer.city}
                      </p>

                    </td>


                    {/* STATUS */}
                    <td className="px-6 py-5">

                      <button
                        onClick={() => handleStatusChange(customer)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                          customer.isActive
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        {customer.isActive ? "Active" : "Inactive"}
                      </button>

                    </td>


                    {/* ACTIONS */}
                    <td className="px-6 py-5">

                      <div className="flex items-center justify-center gap-2">

                        <button
                          onClick={() => handleEdit(customer)}
                          title="Edit Customer"
                          className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          onClick={() => handleDelete(customer._id)}
                          title="Delete Customer"
                          className="p-2 rounded-lg text-red-500 hover:bg-red-50 transition"
                        >
                          <Trash2 size={18} />
                        </button>

                      </div>

                    </td>

                  </tr>

                ))

              ) : (

                <tr>
                  <td
                    colSpan="5"
                    className="text-center py-12 text-gray-400"
                  >
                    No customers found
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>


        {/* PAGINATION */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-5 border-t border-gray-100">

          <p className="text-sm text-gray-500">
            Showing {customers.length} of {totalCustomers} customers
          </p>

          <div className="flex items-center gap-3">

            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={19} />
            </button>

            <span className="text-sm font-medium text-gray-700">
              Page {page} of {totalPages}
            </span>

            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight size={19} />
            </button>

          </div>

        </div>

      </div>


      {/* ADD / EDIT MODAL */}
      {showModal && (

        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

          <div className="bg-white w-full max-w-xl rounded-2xl shadow-xl overflow-hidden max-h-[90vh] overflow-y-auto">

            {/* MODAL HEADER */}
            <div className="bg-[#009b8c] px-6 py-5 flex items-center justify-between">

              <div>
                <h2 className="text-xl font-bold text-white">
                  {editCustomer ? "Edit Customer" : "Add New Customer"}
                </h2>

                <p className="text-teal-50 text-sm mt-1">
                  Enter customer information below
                </p>
              </div>

              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="text-white hover:bg-white/20 p-2 rounded-lg"
              >
                <X size={22} />
              </button>

            </div>


            {/* FORM */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5">

              {/* NAME */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Customer Name
                </label>

                <div className="relative">

                  <UserRound
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter customer name"
                    required
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-[#009b8c] focus:ring-2 focus:ring-teal-50"
                  />

                </div>
              </div>


              {/* EMAIL */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address
                </label>

                <div className="relative">

                  <Mail
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                    required
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-[#009b8c] focus:ring-2 focus:ring-teal-50"
                  />

                </div>
              </div>


              {/* PHONE + CITY */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Phone number"
                    required
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-[#009b8c] focus:ring-2 focus:ring-teal-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    City
                  </label>

                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Enter city"
                    required
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-[#009b8c] focus:ring-2 focus:ring-teal-50"
                  />
                </div>

              </div>


              {/* PASSWORD */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Password
                </label>

                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder={
                    editCustomer
                      ? "Leave blank to keep existing password"
                      : "Enter customer password"
                  }
                  required={!editCustomer}
                  minLength={8}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-[#009b8c] focus:ring-2 focus:ring-teal-50"
                />

                {editCustomer && (
                  <p className="text-xs text-gray-400 mt-2">
                    Leave blank if you don't want to change the password.
                  </p>
                )}

              </div>


              {/* BUTTONS */}
              <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">

                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="px-5 py-3 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3 rounded-xl bg-[#009b8c] hover:bg-[#008577] text-white font-semibold disabled:opacity-60"
                >
                  {loading
                    ? "Saving..."
                    : editCustomer
                      ? "Update Customer"
                      : "Add Customer"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Customer;
