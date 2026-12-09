
import { useEffect, useState } from "react";
import {
    Plus, Layers, FolderOpen, Trash2, X, ImagePlus, Eye, Pencil
} from "lucide-react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import api from "../api/axiosInstance";

function Category() {

    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showModal, setShowModal] = useState(false);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");

    const [editCategory, setEditCategory] = useState(null);
    const [viewCategory, setViewCategory] = useState(null);

    // Fetch Categories
    const fetchCategories = async () => {
        try {
            setLoading(true);

            const response = await api.get("/categories");

            if (response.data.success) {
                setCategories(response.data.data);
            }

        } catch (error) {
            console.log(error);
            toast.error("Failed to fetch categories");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    // Select Image
    const handleImageChange = (e) => {
        const file = e.target.files[0];

        if (file) {
            setImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    // Reset Form
    const resetForm = () => {
        setName("");
        setDescription("");
        setImage(null);
        setPreview("");
    };

    // Add Category

    const handleAddCategory = async (e) => {
        e.preventDefault();

        if (!name.trim()) {
            toast.error("Category name is required");
            return;
        }

        if (!editCategory && !image) {
            toast.error("Please select a category image");
            return;
        }

        try {
            setSaving(true);

            const formData = new FormData();

            formData.append("name", name);
            formData.append("description", description);

            if (image) {
                formData.append("image", image);
            }

            let response;

            if (editCategory) {
                response = await api.put(
                    `/categories/update/${editCategory._id}`,
                    formData
                );
            } else {
                response = await api.post(
                    "/categories/create",
                    formData
                );
            }

            if (response.data.success) {
                toast.success(
                    editCategory
                        ? "Category updated successfully"
                        : "Category added successfully"
                );

                setShowModal(false);
                setEditCategory(null);
                resetForm();
                fetchCategories();
            }

        } catch (error) {
            console.log(error);
            toast.error(
                error.response?.data?.message || "Operation failed"
            );
        } finally {
            setSaving(false);
        }
    };


    const handleStatusChange = async (category) => {
        try {
            await api.patch(
                `/categories/status-update/${category._id}`,
                { status: !category.status }
            );

            toast.success("Category status updated");
            fetchCategories();

        } catch (error) {
            toast.error("Failed to update status");
        }
    };


    // View Category
    const handleView = (category) => {
        setViewCategory(category);
    };

    // Edit Category
    const handleEdit = (category) => {
        setEditCategory(category);

        setName(category.name);
        setDescription(category.description || "");
        setImage(null);
        setPreview(category.image || "");

        setShowModal(true);
    };

    // Delete Category
    const handleDelete = async (id) => {

        const result = await Swal.fire({
            title: "Are you sure?",
            text: "This category will be deleted.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#009688",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it"
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/categories/delete/${id}`);

                toast.success("Category deleted successfully");
                fetchCategories();

            } catch (error) {
                toast.error(
                    error.response?.data?.message || "Delete failed"
                );
            }
        }
    };

    return (
        <div className="space-y-8">

            {/* Heading */}
            <div className="flex items-center justify-between flex-wrap gap-5">

                <div>
                    <div className="flex items-center gap-2 text-sm text-[#608d75] font-semibold mb-2">
                        <Layers size={17} />
                        <span>STORE MANAGEMENT</span>
                    </div>

                    <h1 className="text-3xl md:text-4xl font-bold text-[#203b32]">
                        Category Management
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Organize and manage your product categories.
                    </p>
                </div>

                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-3 bg-[#203b32] text-white px-6 py-4 rounded-xl font-semibold hover:bg-[#315b49] shadow-lg shadow-[#203b32]/15 hover:-translate-y-1 transition-all duration-300"
                >
                    <Plus size={21} />
                    Add Category
                </button>

            </div>

            {/* Category Count */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">

                    <div className="absolute top-0 left-0 w-full h-1 bg-[#608d75]"></div>

                    <div className="flex items-center justify-between">

                        <div>
                            <p className="text-gray-500 text-sm font-medium">
                                Total Categories
                            </p>

                            <h2 className="text-3xl font-bold text-[#203b32] mt-3">
                                {categories.length}
                            </h2>

                            <p className="text-xs text-gray-400 mt-2">
                                Categories in your store
                            </p>
                        </div>

                        <div className="bg-[#e8f4ee] text-[#397b5d] p-4 rounded-2xl">
                            <Layers size={28} />
                        </div>

                    </div>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">

                    <div className="absolute top-0 left-0 w-full h-1 bg-green-500"></div>

                    <div className="flex items-center justify-between">

                        <div>
                            <p className="text-gray-500 text-sm font-medium">
                                Active Categories
                            </p>

                            <h2 className="text-3xl font-bold text-[#203b32] mt-3">
                                {categories.filter(category => category.status).length}
                            </h2>

                            <p className="text-xs text-gray-400 mt-2">
                                Currently available
                            </p>
                        </div>

                        <div className="bg-green-50 text-green-600 p-4 rounded-2xl">
                            <FolderOpen size={28} />
                        </div>

                    </div>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">

                    <div className="absolute top-0 left-0 w-full h-1 bg-orange-400"></div>

                    <div className="flex items-center justify-between">

                        <div>
                            <p className="text-gray-500 text-sm font-medium">
                                Inactive Categories
                            </p>

                            <h2 className="text-3xl font-bold text-[#203b32] mt-3">
                                {categories.filter(category => !category.status).length}
                            </h2>

                            <p className="text-xs text-gray-400 mt-2">
                                Currently unavailable
                            </p>
                        </div>

                        <div className="bg-orange-50 text-orange-500 p-4 rounded-2xl">
                            <FolderOpen size={28} />
                        </div>

                    </div>
                </div>

            </div>

            {/* Category Table */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">

                <div className="p-7 flex items-center justify-between flex-wrap gap-3 border-b border-gray-100">

                    <div>
                        <h2 className="text-xl font-bold text-[#203b32]">
                            All Categories
                        </h2>

                        <p className="text-sm text-gray-400 mt-1">
                            View and manage your store categories.
                        </p>
                    </div>

                    <div className="bg-[#e8f4ee] text-[#397b5d] px-4 py-2 rounded-xl text-sm font-semibold">
                        {categories.length} Categories
                    </div>

                </div>

                <div className="overflow-x-auto">

                    <table className="w-full text-left">

                        <thead>
                            <tr className="bg-[#f8faf8] text-gray-500 text-xs tracking-wider">
                                <th className="px-6 py-5 font-semibold">IMAGE</th>
                                <th className="px-6 py-5 font-semibold">CATEGORY NAME</th>
                                <th className="px-6 py-5 font-semibold">STATUS</th>
                                <th className="px-6 py-5 font-semibold">CATEGORY ID</th>
                                <th className="px-6 py-5 font-semibold text-center">ACTIONS</th>
                            </tr>
                        </thead>

                        <tbody>

                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-20">
                                        <div className="w-10 h-10 border-4 border-[#dcebe2] border-t-[#397b5d] rounded-full animate-spin mx-auto mb-4"></div>
                                        <p className="text-gray-500 font-medium">
                                            Loading categories...
                                        </p>
                                    </td>
                                </tr>
                            ) : categories.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="py-20 text-center">

                                        <div className="w-20 h-20 bg-[#f0f6f2] rounded-3xl flex items-center justify-center mx-auto mb-5">
                                            <FolderOpen
                                                size={38}
                                                className="text-[#608d75]"
                                            />
                                        </div>

                                        <h3 className="text-lg font-bold text-[#203b32]">
                                            No categories found
                                        </h3>

                                        <p className="text-gray-400 mt-2">
                                            Add your first category to get started.
                                        </p>

                                    </td>
                                </tr>
                            ) : (
                                categories.map((category) => (
                                    <tr
                                        key={category._id}
                                        className="border-b border-gray-100 hover:bg-[#f8faf8] transition-colors duration-200 group"
                                    >

                                        <td className="px-6 py-4">
                                            {category.image ? (
                                                <div className="w-16 h-16 rounded-xl overflow-hidden shadow-sm border border-gray-100">
                                                    <img
                                                        src={category.image}
                                                        alt={category.name}
                                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                                    />
                                                </div>
                                            ) : (
                                                <div className="w-16 h-16 bg-gray-100 rounded-xl flex items-center justify-center">
                                                    <ImagePlus className="text-gray-400" />
                                                </div>
                                            )}
                                        </td>

                                        <td className="px-6 py-5">
                                            <p className="font-bold text-[#203b32]">
                                                {category.name}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1">
                                                Product Category
                                            </p>
                                        </td>

                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => handleStatusChange(category)}
                                                className={`px-4 py-2 rounded-full text-xs font-bold transition-all duration-200 hover:scale-105 ${category.status
                                                    ? "bg-green-50 text-green-700 border border-green-100 hover:bg-green-100"
                                                    : "bg-red-50 text-red-600 border border-red-100 hover:bg-red-100"
                                                    }`}
                                            >
                                                <span className={`inline-block w-2 h-2 rounded-full mr-2 ${category.status ? "bg-green-500" : "bg-red-500"}`}></span>
                                                {category.status ? "Active" : "Inactive"}
                                            </button>
                                        </td>

                                        <td className="px-6 py-5 text-gray-400 text-xs font-mono">
                                            {category._id}
                                        </td>

                                        <td className="px-6 py-5">
                                            <div className="flex items-center justify-center gap-2">

                                                {/* View */}
                                                <button
                                                    onClick={() => handleView(category)}
                                                    className="p-3 rounded-xl text-teal-600 bg-teal-50 hover:bg-teal-100 hover:scale-110 transition-all duration-200"
                                                    title="View Category"
                                                >
                                                    <Eye size={17} />
                                                </button>

                                                {/* Edit */}
                                                <button
                                                    onClick={() => handleEdit(category)}
                                                    className="p-3 rounded-xl text-blue-600 bg-blue-50 hover:bg-blue-100 hover:scale-110 transition-all duration-200"
                                                    title="Edit Category"
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                {/* Delete */}
                                                <button
                                                    onClick={() => handleDelete(category._id)}
                                                    className="p-3 rounded-xl text-red-500 bg-red-50 hover:bg-red-100 hover:scale-110 transition-all duration-200"
                                                    title="Delete Category"
                                                >
                                                    <Trash2 size={17} />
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

            {/* Add Category Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-[#142d25]/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">

                    <div className="bg-white w-full max-w-[520px] rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">

                        <div className="bg-[#203b32] px-7 py-6 rounded-t-3xl flex justify-between items-center">

                            <div>
                                <p className="text-[#d5b79e] text-xs font-semibold tracking-wider mb-1">
                                    SHOPADMIN
                                </p>

                                <h2 className="text-2xl font-bold text-white">
                                    {editCategory ? "Edit Category" : "Add New Category"}
                                </h2>
                            </div>

                            <button
                                onClick={() => {
                                    setShowModal(false);
                                    setEditCategory(null);
                                    resetForm();
                                }}
                                className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition"
                            >
                                <X size={22} />
                            </button>

                        </div>

                        <form onSubmit={handleAddCategory} className="p-7">

                            {/* Name */}
                            <label className="block text-sm font-semibold text-[#203b32] mb-2">
                                Category Name *
                            </label>

                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter category name"
                                className="w-full border border-gray-200 rounded-xl p-4 outline-none focus:border-[#608d75] focus:ring-4 focus:ring-[#608d75]/10 mb-6 transition"
                            />

                            {/* Description */}
                            <label className="block text-sm font-semibold text-[#203b32] mb-2">
                                Description
                            </label>

                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Enter category description"
                                rows="3"
                                className="w-full border border-gray-200 rounded-xl p-4 outline-none focus:border-[#608d75] focus:ring-4 focus:ring-[#608d75]/10 mb-6 transition resize-none"
                            />

                            {/* Image Upload */}
                            <label className="block text-sm font-semibold text-[#203b32] mb-2">
                                Category Image *
                            </label>

                            <label className="border-2 border-dashed border-[#c9d9ce] bg-[#f8faf8] rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer hover:border-[#608d75] hover:bg-[#edf5ef] transition-all duration-300">

                                {preview ? (
                                    <img
                                        src={preview}
                                        alt="Preview"
                                        className="w-36 h-36 object-cover rounded-2xl shadow-md"
                                    />
                                ) : (
                                    <>
                                        <div className="bg-[#e3f1e8] p-4 rounded-2xl mb-3">
                                            <ImagePlus size={34} className="text-[#397b5d]" />
                                        </div>

                                        <p className="text-[#203b32] font-semibold">
                                            Click to upload image
                                        </p>

                                        <p className="text-gray-400 text-xs mt-2">
                                            PNG, JPG or WEBP
                                        </p>
                                    </>
                                )}

                                <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    onChange={handleImageChange}
                                    className="hidden"
                                />

                            </label>

                            {image && (
                                <p className="text-sm text-gray-500 mt-3">
                                    Selected: {image.name}
                                </p>
                            )}

                            {/* Buttons */}
                            <div className="flex justify-end gap-3 mt-8">

                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowModal(false);
                                        resetForm();
                                    }}
                                    className="px-6 py-3 rounded-xl bg-gray-100 text-gray-600 font-semibold hover:bg-gray-200 transition"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-6 py-3 rounded-xl bg-[#203b32] text-white font-semibold hover:bg-[#315b49] shadow-lg shadow-[#203b32]/15 transition disabled:opacity-60"
                                >
                                    {saving ? "Saving..." : editCategory ? "Update Category" : "Save Category"}
                                </button>

                            </div>

                        </form>
                    </div>
                </div>
            )}


            {/* View Category Modal */}
            {viewCategory && (
                <div className="fixed inset-0 bg-[#142d25]/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">

                    <div className="bg-white w-full max-w-[470px] rounded-3xl shadow-2xl overflow-hidden">

                        <div className="bg-[#203b32] px-7 py-6 flex justify-between items-center">

                            <div>
                                <p className="text-[#d5b79e] text-xs font-semibold tracking-wider mb-1">
                                    SHOPADMIN
                                </p>

                                <h2 className="text-2xl font-bold text-white">
                                    Category Details
                                </h2>
                            </div>

                            <button
                                onClick={() => setViewCategory(null)}
                                className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition"
                            >
                                <X size={22} />
                            </button>

                        </div>

                        <div className="p-7">

                            {viewCategory.image && (
                                <div className="rounded-2xl overflow-hidden mb-6 shadow-sm">
                                    <img
                                        src={viewCategory.image}
                                        alt={viewCategory.name}
                                        className="w-full h-52 object-cover"
                                    />
                                </div>
                            )}

                            <div className="space-y-5">

                                <div>
                                    <p className="text-xs font-semibold tracking-wider text-gray-400 uppercase mb-1">
                                        Category Name
                                    </p>
                                    <p className="font-bold text-lg text-[#203b32]">
                                        {viewCategory.name}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs font-semibold tracking-wider text-gray-400 uppercase mb-1">
                                        Description
                                    </p>
                                    <p className="text-gray-600">
                                        {viewCategory.description || "No description"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs font-semibold tracking-wider text-gray-400 uppercase mb-1">
                                        Category ID
                                    </p>
                                    <p className="text-xs text-gray-500 break-all font-mono bg-gray-50 p-3 rounded-xl">
                                        {viewCategory._id}
                                    </p>
                                </div>

                            </div>

                            <button
                                onClick={() => setViewCategory(null)}
                                className="w-full mt-7 bg-[#203b32] text-white py-3.5 rounded-xl font-semibold hover:bg-[#315b49] transition shadow-md"
                            >
                                Close
                            </button>

                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default Category;
