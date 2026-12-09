
import React, { useEffect, useMemo, useState } from "react";
import api from "../api/axiosInstance";
import { toast } from "sonner";

import {
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    Package,
    ShoppingBag,
    Tags,
    TrendingUp,
    ImagePlus,
    ChevronDown,
    Eye,
    Filter
} from "lucide-react";

const defaultSizechart = [
    { size: "S", bust: 34, waist: 28, hip: 36, length: 38 },
    { size: "M", bust: 36, waist: 30, hip: 38, length: 40 },
    { size: "L", bust: 38, waist: 32, hip: 40, length: 42 },
    { size: "XL", bust: 40, waist: 34, hip: 42, length: 44 }
];

const Product = () => {

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [showModal, setShowModal] = useState(false);
    const [editProduct, setEditProduct] = useState(null);
    const [viewProduct, setViewProduct] = useState(null);

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");

    // Form states
    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [description, setDescription] = useState("");
    const [sku, setSku] = useState("");
    const [color, setColor] = useState("");
    const [fabric, setFabric] = useState("");
    const [sizechart, setSizechart] = useState(
        JSON.stringify(defaultSizechart, null, 2));

    const [selectedSizes, setSelectedSizes] = useState(["S", "M", "L", "XL"]);

    const [discount, setDiscount] = useState(0);
    const [category, setCategory] = useState("");
    const [stock, setStock] = useState(true);
    const [isActive, setIsActive] = useState(true);
    const [isFeatured, setIsFeatured] = useState(false);
    const [isNewArrival, setIsNewArrival] = useState(false);
    const [isBestSeller, setIsBestSeller] = useState(false);
    const [isSale, setIsSale] = useState(false);

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");

    // Fetch products
    const fetchProducts = async () => {
        try {
            setLoading(true);

            const response = await api.get("/products");
            setProducts(response.data.data || []);

        } catch (error) {
            console.log(error);
            toast.error("Unable to load products");
        } finally {
            setLoading(false);
        }
    };

    // Fetch categories
    const fetchCategories = async () => {
        try {
            const response = await api.get("/categories");
            setCategories(response.data.data || []);
        } catch (error) {
            console.log(error);
            toast.error("Unable to load categories");
        }
    };

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, []);

    // Filter and search
    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const matchesSearch =
                product.name?.toLowerCase().includes(search.toLowerCase()) ||
                product.sku?.toLowerCase().includes(search.toLowerCase());

            const matchesFilter =
                filter === "All" ||
                (filter === "Active" && product.isActive) ||
                (filter === "Inactive" && !product.isActive) ||
                (filter === "In Stock" && product.stock) ||
                (filter === "Out of Stock" && !product.stock);

            return matchesSearch && matchesFilter;
        });
    }, [products, search, filter]);

    // Reset form
    const resetForm = () => {
        setName("");
        setPrice("");
        setDescription("");
        setSku("");
        setColor("");
        setFabric("");
        setSizechart(JSON.stringify(defaultSizechart, null, 2));
        setSelectedSizes(["S", "M", "L", "XL"]);
        setDiscount(0);
        setCategory("");
        setStock(true);
        setImage(null);
        setPreview("");
        setEditProduct(null);
        setIsActive(true);
        setIsFeatured(false);
        setIsNewArrival(false);
        setIsBestSeller(false);
        setIsSale(false);
    };

    // Open Add modal
    const handleAdd = () => {
        resetForm();
        setShowModal(true);
    };

    // Open Edit modal
    const handleEdit = (product) => {
        setEditProduct(product);

        setName(product.name || "");
        setPrice(product.price ?? "");
        setDescription(product.description || "");
        setSku(product.sku || "");
        setIsSale(product.isSale ?? product.sale ?? false);
        setColor(product.color || "");
        setFabric(product.fabric || "");
        setIsActive(product.isActive ?? true);
        setIsFeatured(product.isFeatured ?? false);
        setIsNewArrival(product.isNewArrival ?? false);
        setIsBestSeller(product.isBestSeller ?? false);
        setIsSale(product.isSale ?? false);

        setSizechart(
            JSON.stringify(product.sizechart || [], null, 2)
        );
        setSelectedSizes(
            (product.sizechart || []).map((item) => item.size)
        );

        setDiscount(product.discount ?? 0);
        setCategory(product.category?._id || product.category || "");
        setStock(product.stock ?? true);

        setImage(null);
        setPreview(product.thumbnail || "");

        setShowModal(true);
    };

    // Image selection
    const handleImageChange = (e) => {
        const file = e.target.files[0];

        if (!file) return;

        if (file.size > 2 * 1024 * 1024) {
            toast.error("Image must be smaller than 2 MB");
            e.target.value = "";
            return;
        }

        setImage(file);
        setPreview(URL.createObjectURL(file));
    };

    // Size selection
    const handleSizeToggle = (size) => {
        let currentChart = [];

        try {
            currentChart = JSON.parse(sizechart);
        } catch {
            currentChart = [];
        }

        if (selectedSizes.includes(size)) {
            const updatedSizes = selectedSizes.filter(
                (item) => item !== size
            );

            setSelectedSizes(updatedSizes);

            const updatedChart = currentChart.filter(
                (item) => item.size !== size
            );

            setSizechart(JSON.stringify(updatedChart, null, 2));

        } else {
            const updatedSizes = [...selectedSizes, size];

            setSelectedSizes(updatedSizes);

            const existingSize = defaultSizechart.find(
                (item) => item.size === size
            );

            const updatedChart = [
                ...currentChart,
                existingSize
            ];

            setSizechart(JSON.stringify(updatedChart, null, 2));
        }
    };

    // Create and Update
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!name.trim() || !price || !description.trim() || !sku.trim()) {
            toast.error("Please fill all required fields");
            return;
        }

        if (Number(price) < 0 || Number(discount) < 0) {
            toast.error("Price and discount cannot be negative");
            return;
        }

        if (!category) {
            toast.error("Please select a category");
            return;
        }

        if (!editProduct && !image) {
            toast.error("Please select a product image");
            return;
        }

        let parsedSizechart;

        try {
            parsedSizechart = JSON.parse(sizechart);

            if (!Array.isArray(parsedSizechart)) {
                toast.error("Size chart must be a JSON array");
                return;
            }

            const validSizes = ["S", "M", "L", "XL"];

            const invalidSize = parsedSizechart.some(
                (item) => !validSizes.includes(item.size)
            );

            if (invalidSize) {
                toast.error("Allowed sizes are S, M, L and XL");
                return;
            }

        } catch {
            toast.error("Please enter valid size chart JSON");
            return;
        }

        try {
            setSaving(true);

            const formData = new FormData();

            formData.append("name", name.trim());
            formData.append("price", price);
            formData.append("description", description);
            formData.append("sku", sku.trim());
            formData.append("color", color);
            formData.append("fabric", fabric);
            formData.append("sizechart", JSON.stringify(parsedSizechart));
            formData.append("discount", discount);
            formData.append("category", category);
            formData.append("stock", String(stock));
            formData.append("isActive", String(isActive));
            formData.append("isFeatured", String(isFeatured));
            formData.append("isNewArrival", String(isNewArrival));
            formData.append("isBestSeller", String(isBestSeller));
            formData.append("isSale", String(isSale));

            if (image) {
                formData.append("image", image);
            }

            if (editProduct) {
                await api.put(
                    `/products/update/${editProduct._id}`,
                    formData
                );

                toast.success("Product updated successfully");
            } else {
                await api.post("/products/create", formData);

                toast.success("Product created successfully");
            }

            setShowModal(false);
            resetForm();
            fetchProducts();

        } catch (error) {
            console.log("Product Error:", error);

            toast.error(
                error.response?.data?.message || "Something went wrong"
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete product
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/products/delete/${id}`);

            toast.success("Product deleted successfully");
            fetchProducts();

        } catch (error) {
            console.log(error);
            toast.error("Failed to delete product");
        }
    };

    // Active / Inactive
    const handleStatusChange = async (product) => {
        try {
            const response = await api.patch(
                `/products/status-update/${product._id}`,
                {
                    isActive: !product.isActive
                }
            );

            if (response.data.success) {
                toast.success("Product status updated");
                await fetchProducts();
            }

        } catch (error) {
            console.log("Status Error:", error.response?.data || error);
            toast.error("Failed to update product status");
        }
    };

    const activeProducts = products.filter(
        (product) => product.isActive
    ).length;

    const outOfStock = products.filter(
        (product) => !product.stock
    ).length;

       return (
        <div className="min-h-screen bg-[#f8f5ed] p-5 md:p-8">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-8">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#608d75] mb-2">
                        Dashboard / Products
                    </p>
                    <h1 className="text-3xl font-bold text-[#203b32]">
                        Product Management
                    </h1>
                    <p className="text-sm text-gray-500 mt-2">
                        Manage your products, inventory and product details.
                    </p>
                </div>

                <button
                    onClick={handleAdd}
                    className="flex items-center justify-center gap-2 bg-[#203b32] text-white px-6 py-3.5 rounded-xl hover:bg-[#345747] transition-all duration-300 shadow-lg shadow-[#203b32]/15 hover:-translate-y-1"
                >
                    <Plus size={19} />
                    Add New Product
                </button>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

                <div className="bg-white rounded-2xl p-5 border border-[#e9e5db] shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-[#608d75]" />
                    <div className="flex justify-between items-center">
                        <div className="p-3 bg-[#edf4ef] text-[#345747] rounded-xl">
                            <Package size={23} />
                        </div>
                        <TrendingUp size={18} className="text-[#608d75]" />
                    </div>
                    <p className="text-sm text-gray-500 mt-5">Total Products</p>
                    <h2 className="text-3xl font-bold text-[#203b32] mt-1">
                        {products.length}
                    </h2>
                    <p className="text-xs text-gray-400 mt-2">Products in your store</p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-[#e9e5db] shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-[#608d75]" />
                    <div className="p-3 bg-green-50 text-green-700 rounded-xl w-fit">
                        <ShoppingBag size={23} />
                    </div>
                    <p className="text-sm text-gray-500 mt-5">Active Products</p>
                    <h2 className="text-3xl font-bold text-[#203b32] mt-1">
                        {activeProducts}
                    </h2>
                    <p className="text-xs text-gray-400 mt-2">Currently active</p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-[#e9e5db] shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-[#d59b76]" />
                    <div className="p-3 bg-orange-50 text-[#b77950] rounded-xl w-fit">
                        <Tags size={23} />
                    </div>
                    <p className="text-sm text-gray-500 mt-5">Categories</p>
                    <h2 className="text-3xl font-bold text-[#203b32] mt-1">
                        {categories.length}
                    </h2>
                    <p className="text-xs text-gray-400 mt-2">Available categories</p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-[#e9e5db] shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-red-400" />
                    <div className="p-3 bg-red-50 text-red-600 rounded-xl w-fit">
                        <Package size={23} />
                    </div>
                    <p className="text-sm text-gray-500 mt-5">Out of Stock</p>
                    <h2 className="text-3xl font-bold text-[#203b32] mt-1">
                        {outOfStock}
                    </h2>
                    <p className="text-xs text-gray-400 mt-2">Products unavailable</p>
                </div>

            </div>

            {/* Product List */}
            <div className="bg-white rounded-2xl border border-[#e9e5db] shadow-sm overflow-hidden">

                <div className="p-5 md:p-6 border-b border-[#eeeae1]">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">

                        <div>
                            <h2 className="text-xl font-bold text-[#203b32]">
                                All Products
                            </h2>
                            <p className="text-sm text-gray-400 mt-1">
                                {filteredProducts.length} products found
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">

                            <div className="relative">
                                <Search
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search products..."
                                    className="w-full sm:w-64 pl-10 pr-4 py-3 bg-[#faf9f6] border border-[#e9e5db] rounded-xl text-sm outline-none focus:border-[#608d75] focus:ring-2 focus:ring-[#608d75]/10 transition"
                                />
                            </div>

                            <div className="relative">
                                <Filter
                                    size={16}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />
                                <select
                                    value={filter}
                                    onChange={(e) => setFilter(e.target.value)}
                                    className="w-full sm:w-44 pl-9 pr-9 py-3 bg-[#faf9f6] border border-[#e9e5db] rounded-xl text-sm outline-none focus:border-[#608d75] appearance-none cursor-pointer"
                                >
                                    <option value="All">All Products</option>
                                    <option value="Active">Active</option>
                                    <option value="Inactive">Inactive</option>
                                    <option value="In Stock">In Stock</option>
                                    <option value="Out of Stock">Out of Stock</option>
                                </select>
                                <ChevronDown
                                    size={15}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                                />
                            </div>

                        </div>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left">

                        <thead className="bg-[#f7f6f1] text-[#60746a] text-xs uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-4 font-semibold">Product</th>
                                <th className="px-6 py-4 font-semibold">SKU</th>
                                <th className="px-6 py-4 font-semibold">Category</th>
                                <th className="px-6 py-4 font-semibold">Price</th>
                                <th className="px-6 py-4 font-semibold">Stock</th>
                                <th className="px-6 py-4 font-semibold">Status</th>
                                <th className="px-6 py-4 font-semibold text-center">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-[#f0ede6]">

                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="text-center py-16 text-gray-400">
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="w-8 h-8 border-4 border-[#dce8df] border-t-[#345747] rounded-full animate-spin" />
                                            Loading products...
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredProducts.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="text-center py-16">
                                        <div className="w-16 h-16 bg-[#f4f3ed] rounded-2xl flex items-center justify-center mx-auto mb-4">
                                            <Package size={30} className="text-[#9eaa9f]" />
                                        </div>
                                        <p className="font-semibold text-[#203b32]">
                                            No products found
                                        </p>
                                        <p className="text-sm text-gray-400 mt-1">
                                            Try adding a product or changing your search.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                filteredProducts.map((product) => (
                                    <tr
                                        key={product._id}
                                        className="hover:bg-[#faf9f6] transition-colors duration-200"
                                    >

                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3 min-w-52">
                                                <img
                                                    src={product.thumbnail}
                                                    alt={product.name}
                                                    className="w-14 h-14 rounded-xl object-cover bg-gray-100 border border-[#eeeae1] shadow-sm"
                                                />
                                                <div>
                                                    <p className="font-semibold text-[#203b32] text-sm">
                                                        {product.name}
                                                    </p>
                                                    <p className="text-xs text-gray-400 mt-1">
                                                        {product.color || "No color added"}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            {product.sku}
                                        </td>

                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {product.category?.name || "N/A"}
                                        </td>

                                        <td className="px-6 py-4">
                                            <p className="font-bold text-[#203b32] text-sm">
                                                ₹{product.price}
                                            </p>
                                            {product.discount > 0 && (
                                                <p className="text-xs text-[#608d75] font-semibold mt-1">
                                                    {product.discount}% off
                                                </p>
                                            )}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                                                product.stock
                                                    ? "bg-[#edf4ef] text-[#345747]"
                                                    : "bg-red-50 text-red-600"
                                            }`}>
                                                {product.stock ? "In Stock" : "Out of Stock"}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => handleStatusChange(product)}
                                                className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-all hover:scale-105 ${
                                                    product.isActive
                                                        ? "bg-[#edf4ef] text-[#345747] hover:bg-[#dceadf]"
                                                        : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                                                }`}
                                            >
                                                {product.isActive ? "Active" : "Inactive"}
                                            </button>
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="flex justify-center gap-2">
                                                <button
                                                    onClick={() => setViewProduct(product)}
                                                    className="p-2.5 rounded-xl text-[#60746a] bg-[#f4f3ed] hover:bg-[#e7ede7] hover:text-[#203b32] transition"
                                                    title="View"
                                                >
                                                    <Eye size={16} />
                                                </button>

                                                <button
                                                    onClick={() => handleEdit(product)}
                                                    className="p-2.5 rounded-xl text-[#527b65] bg-[#edf4ef] hover:bg-[#dceadf] transition"
                                                    title="Edit"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(product._id)}
                                                    className="p-2.5 rounded-xl text-red-500 bg-red-50 hover:bg-red-100 transition"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>

                                    </tr>
                                ))
                            )}

                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add / Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 bg-[#14251e]/65 backdrop-blur-sm flex items-center justify-center p-3 md:p-6">

                    <div className="bg-[#faf9f6] w-full max-w-4xl max-h-[94vh] overflow-y-auto rounded-3xl shadow-2xl">

                        {/* Modal Header */}
                        <div className="sticky top-0 z-20 bg-[#203b32] px-6 py-5 flex justify-between items-center">
                            <div className="flex items-center gap-4">
                                <div className="bg-white/10 p-3 rounded-2xl">
                                    <ShoppingBag size={24} className="text-white" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white">
                                        {editProduct ? "Edit Product" : "Add New Product"}
                                    </h2>
                                    <p className="text-sm text-[#c5d5ca] mt-1">
                                        Fill in the details to manage your product
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    setShowModal(false);
                                    resetForm();
                                }}
                                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-5 md:p-7 space-y-6">

                            {/* Basic Information */}
                            <div className="bg-white border border-[#e9e5db] rounded-2xl p-5 md:p-6 shadow-sm">

                                <div className="flex items-center gap-3 mb-6">
                                    <div className="p-3 bg-[#edf4ef] text-[#345747] rounded-xl">
                                        <Package size={21} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-[#203b32]">
                                            Basic Information
                                        </h3>
                                        <p className="text-xs text-gray-400 mt-1">
                                            Enter the basic details of your product
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                                    <div>
                                        <label className="text-sm font-semibold text-gray-600 block mb-2">
                                            Product Name *
                                        </label>
                                        <input
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="Enter product name"
                                            className="w-full bg-[#faf9f6] border border-[#e9e5db] rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-[#608d75] focus:ring-2 focus:ring-[#608d75]/10 transition"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="text-sm font-semibold text-gray-600 block mb-2">
                                            SKU *
                                        </label>
                                        <input
                                            type="text"
                                            value={sku}
                                            onChange={(e) => setSku(e.target.value)}
                                            placeholder="Example: DRESS001"
                                            className="w-full bg-[#faf9f6] border border-[#e9e5db] rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-[#608d75] focus:ring-2 focus:ring-[#608d75]/10 transition"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="text-sm font-semibold text-gray-600 block mb-2">
                                            Price (₹) *
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={price}
                                            onChange={(e) => setPrice(e.target.value)}
                                            placeholder="Enter product price"
                                            className="w-full bg-[#faf9f6] border border-[#e9e5db] rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-[#608d75] focus:ring-2 focus:ring-[#608d75]/10 transition"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="text-sm font-semibold text-gray-600 block mb-2">
                                            Discount (%)
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={discount}
                                            onChange={(e) => setDiscount(e.target.value)}
                                            placeholder="Enter discount percentage"
                                            className="w-full bg-[#faf9f6] border border-[#e9e5db] rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-[#608d75] focus:ring-2 focus:ring-[#608d75]/10 transition"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-sm font-semibold text-gray-600 block mb-2">
                                            Category *
                                        </label>
                                        <select
                                            value={category}
                                            onChange={(e) => setCategory(e.target.value)}
                                            className="w-full bg-[#faf9f6] border border-[#e9e5db] rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-[#608d75] transition"
                                            required
                                        >
                                            <option value="">Select category</option>
                                            {categories.map((cat) => (
                                                <option key={cat._id} value={cat._id}>
                                                    {cat.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="text-sm font-semibold text-gray-600 block mb-2">
                                            Color
                                        </label>
                                        <input
                                            type="text"
                                            value={color}
                                            onChange={(e) => setColor(e.target.value)}
                                            placeholder="Example: Pink"
                                            className="w-full bg-[#faf9f6] border border-[#e9e5db] rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-[#608d75] transition"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-sm font-semibold text-gray-600 block mb-2">
                                            Fabric
                                        </label>
                                        <input
                                            type="text"
                                            value={fabric}
                                            onChange={(e) => setFabric(e.target.value)}
                                            placeholder="Example: Cotton"
                                            className="w-full bg-[#faf9f6] border border-[#e9e5db] rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-[#608d75] transition"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-sm font-semibold text-gray-600 block mb-2">
                                            Description *
                                        </label>
                                        <input
                                            type="text"
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            placeholder="Short product description"
                                            className="w-full bg-[#faf9f6] border border-[#e9e5db] rounded-xl px-4 py-3 text-sm outline-none focus:bg-white focus:border-[#608d75] transition"
                                            required
                                        />
                                    </div>

                                </div>
                            </div>

                            {/* Product Options */}
                            <div className="bg-white border border-[#e9e5db] rounded-2xl p-5 md:p-6 shadow-sm">

                                <div className="flex items-center gap-3 mb-6">
                                    <div className="p-3 bg-[#f8eee7] text-[#b77950] rounded-xl">
                                        <Tags size={21} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-[#203b32]">
                                            Product Visibility & Options
                                        </h3>
                                        <p className="text-xs text-gray-400 mt-1">
                                            Manage product labels and availability
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                    {[
                                        { label: "Active", description: "Show product as active", value: isActive, setter: setIsActive },
                                        { label: "Featured", description: "Show in featured products", value: isFeatured, setter: setIsFeatured },
                                        { label: "New Arrival", description: "Mark as a new arrival", value: isNewArrival, setter: setIsNewArrival },
                                        { label: "Best Seller", description: "Mark as a best seller", value: isBestSeller, setter: setIsBestSeller },
                                        { label: "On Sale", description: "Show as a sale product", value: isSale, setter: setIsSale },
                                        { label: "In Stock", description: "Product availability", value: stock, setter: setStock },
                                    ].map((item) => (
                                        <label
                                            key={item.label}
                                            className="bg-[#f8faf7] border border-[#e5ece5] rounded-2xl p-4 flex items-center justify-between cursor-pointer hover:border-[#9ab6a2] hover:bg-[#f1f6f1] transition"
                                        >
                                            <div>
                                                <p className="font-semibold text-[#203b32] text-sm">
                                                    {item.label}
                                                </p>
                                                <p className="text-xs text-gray-400 mt-1">
                                                    {item.description}
                                                </p>
                                            </div>
                                            <input
                                                type="checkbox"
                                                checked={item.value}
                                                onChange={(e) => item.setter(e.target.checked)}
                                                className="w-5 h-5 accent-[#345747] cursor-pointer"
                                            />
                                        </label>
                                    ))}

                                </div>
                            </div>

                            {/* Size Chart */}
                            <div className="bg-white border border-[#e9e5db] rounded-2xl p-5 md:p-6 shadow-sm">

                                <div className="flex items-center gap-3 mb-6">
                                    <div className="p-3 bg-[#f1eef8] text-purple-600 rounded-xl">
                                        <Tags size={21} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-[#203b32]">
                                            Size Chart
                                        </h3>
                                        <p className="text-xs text-gray-400 mt-1">
                                            Select available sizes for this product
                                        </p>
                                    </div>
                                </div>

                                <div className="mb-5">
                                    <label className="text-sm font-semibold text-gray-600 block mb-3">
                                        Select Product Sizes
                                    </label>

                                    <div className="flex flex-wrap gap-3">
                                        {["S", "M", "L", "XL"].map((size) => (
                                            <button
                                                key={size}
                                                type="button"
                                                onClick={() => handleSizeToggle(size)}
                                                className={`w-14 h-12 rounded-xl font-bold text-sm border transition-all duration-200 ${
                                                    selectedSizes.includes(size)
                                                        ? "bg-[#203b32] text-white border-[#203b32] shadow-md shadow-[#203b32]/15"
                                                        : "bg-[#faf9f6] text-gray-600 border-[#e9e5db] hover:border-[#608d75] hover:text-[#345747]"
                                                }`}
                                            >
                                                {size}
                                            </button>
                                        ))}
                                    </div>

                                    <p className="text-xs text-gray-400 mt-3">
                                        {selectedSizes.length} sizes selected
                                    </p>
                                </div>

                                <div className="bg-[#f3f7f2] border border-[#e3ebe1] rounded-xl p-4 mb-5">
                                    <p className="text-sm font-semibold text-[#203b32] mb-3">
                                        Available Sizes
                                    </p>

                                    <div className="flex flex-wrap gap-2">
                                        {selectedSizes.length > 0 ? (
                                            selectedSizes.map((size) => (
                                                <span
                                                    key={size}
                                                    className="bg-white text-[#345747] border border-[#dce8df] px-3 py-1.5 rounded-lg text-xs font-bold"
                                                >
                                                    {size}
                                                </span>
                                            ))
                                        ) : (
                                            <p className="text-xs text-gray-400">
                                                No size selected
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <label className="text-sm font-semibold text-gray-600 block mb-2">
                                    Size Measurements (JSON)
                                </label>

                                <textarea
                                    value={sizechart}
                                    onChange={(e) => setSizechart(e.target.value)}
                                    rows="8"
                                    className="w-full bg-[#faf9f6] border border-[#e9e5db] rounded-xl p-4 text-sm font-mono outline-none focus:bg-white focus:border-[#608d75] focus:ring-2 focus:ring-[#608d75]/10 transition"
                                />

                                <p className="text-xs text-gray-400 mt-2">
                                    Edit bust, waist, hip and length measurements if required.
                                </p>
                            </div>

                            {/* Product Image */}
                            <div className="bg-white border border-[#e9e5db] rounded-2xl p-5 md:p-6 shadow-sm">

                                <div className="flex items-center gap-3 mb-6">
                                    <div className="p-3 bg-[#f8eee7] text-[#b77950] rounded-xl">
                                        <ImagePlus size={21} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-[#203b32]">
                                            Product Image
                                        </h3>
                                        <p className="text-xs text-gray-400 mt-1">
                                            Upload a clear image of your product
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                                    <label className="min-h-48 border-2 border-dashed border-[#b8cdbd] bg-[#f5f8f4] rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-[#edf4ef] hover:border-[#608d75] transition-all duration-300 p-5">
                                        <div className="bg-white p-4 rounded-2xl shadow-sm mb-3">
                                            <ImagePlus size={30} className="text-[#345747]" />
                                        </div>
                                        <span className="text-sm font-bold text-[#203b32]">
                                            Click to upload image
                                        </span>
                                        <span className="text-xs text-gray-400 mt-2">
                                            JPG, PNG, WEBP · Max 2 MB
                                        </span>
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp,image/svg+xml"
                                            onChange={handleImageChange}
                                            className="hidden"
                                        />
                                    </label>

                                    <div className="min-h-48 bg-[#faf9f6] border border-[#e9e5db] rounded-2xl flex flex-col items-center justify-center p-4">
                                        {preview ? (
                                            <>
                                                <img
                                                    src={preview}
                                                    alt="Product Preview"
                                                    className="w-36 h-36 object-cover rounded-2xl shadow-md border border-[#e9e5db]"
                                                />
                                                <p className="text-xs text-[#345747] font-semibold mt-3">
                                                    Image Preview
                                                </p>
                                            </>
                                        ) : (
                                            <>
                                                <ImagePlus size={35} className="text-gray-300 mb-3" />
                                                <p className="text-sm text-gray-400">
                                                    No image selected
                                                </p>
                                            </>
                                        )}
                                    </div>

                                </div>

                                {editProduct && (
                                    <p className="text-xs text-gray-400 mt-3">
                                        Leave image unchanged to keep the existing product image.
                                    </p>
                                )}
                            </div>

                            {/* Footer Buttons */}
                            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-3">

                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowModal(false);
                                        resetForm();
                                    }}
                                    className="px-7 py-3 rounded-xl border border-[#dedbd2] text-gray-600 text-sm font-semibold hover:bg-[#f0eee7] transition"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-8 py-3 rounded-xl bg-[#203b32] text-white text-sm font-bold hover:bg-[#345747] shadow-lg shadow-[#203b32]/15 transition-all disabled:opacity-50"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editProduct
                                            ? "Save Changes"
                                            : "Create Product"
                                    }
                                </button>

                            </div>

                        </form>
                    </div>
                </div>
            )}

            {/* View Product Modal */}
            {viewProduct && (
                <div className="fixed inset-0 z-50 bg-[#14251e]/65 backdrop-blur-sm flex items-center justify-center p-4">

                    <div className="bg-[#faf9f6] w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden">

                        <div className="flex justify-between items-center p-5 bg-[#203b32]">
                            <div>
                                <h2 className="text-lg font-bold text-white">
                                    Product Details
                                </h2>
                                <p className="text-xs text-[#c5d5ca] mt-1">
                                    View product information
                                </p>
                            </div>

                            <button
                                onClick={() => setViewProduct(null)}
                                className="p-2.5 bg-white/10 rounded-xl hover:bg-white/20 text-white transition"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className="p-6">

                            <img
                                src={viewProduct.thumbnail}
                                alt={viewProduct.name}
                                className="w-full h-56 object-cover rounded-2xl bg-gray-100 border border-[#e9e5db]"
                            />

                            <h3 className="text-xl font-bold text-[#203b32] mt-5">
                                {viewProduct.name}
                            </h3>

                            <p className="text-gray-500 text-sm mt-2 leading-relaxed">
                                {viewProduct.description}
                            </p>

                            <div className="grid grid-cols-2 gap-4 mt-5">

                                <div className="bg-white border border-[#e9e5db] p-4 rounded-xl">
                                    <p className="text-xs text-gray-400">Price</p>
                                    <p className="font-bold text-[#203b32] mt-1">
                                        ₹{viewProduct.price}
                                    </p>
                                </div>

                                <div className="bg-white border border-[#e9e5db] p-4 rounded-xl">
                                    <p className="text-xs text-gray-400">SKU</p>
                                    <p className="font-bold text-[#203b32] mt-1">
                                        {viewProduct.sku}
                                    </p>
                                </div>

                                <div className="bg-white border border-[#e9e5db] p-4 rounded-xl">
                                    <p className="text-xs text-gray-400">Color</p>
                                    <p className="font-bold text-[#203b32] mt-1">
                                        {viewProduct.color || "N/A"}
                                    </p>
                                </div>

                                <div className="bg-white border border-[#e9e5db] p-4 rounded-xl">
                                    <p className="text-xs text-gray-400">Fabric</p>
                                    <p className="font-bold text-[#203b32] mt-1">
                                        {viewProduct.fabric || "N/A"}
                                    </p>
                                </div>

                            </div>

                            <button
                                onClick={() => setViewProduct(null)}
                                className="w-full bg-[#203b32] text-white py-3 rounded-xl mt-5 hover:bg-[#345747] transition font-semibold"
                            >
                                Close
                            </button>

                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default Product;
