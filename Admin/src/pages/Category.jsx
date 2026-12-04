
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
        <div>

            {/* Heading */}
            <div className="flex items-center justify-between mb-7">
                <div>
                    <h1 className="text-4xl font-bold text-[#203047]">
                        Category Management
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Organize and manage your product categories.
                    </p>
                </div>

                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-3 bg-[#009b8c] text-white px-6 py-4 rounded-xl font-semibold hover:bg-[#008477] shadow-md"
                >
                    <Plus size={21} />
                    Add Category
                </button>
            </div>

            {/* Category Count */}
            <div className="bg-white rounded-2xl p-7 border border-gray-100 shadow-sm mb-7 flex items-center gap-6">

                <div className="bg-[#edfffb] p-5 rounded-xl text-[#009b8c]">
                    <Layers size={34} />
                </div>

                <div>
                    <p className="text-gray-500">Total Categories</p>
                    <h2 className="text-3xl font-bold text-[#203047] mt-1">
                        {categories.length}
                    </h2>
                </div>

            </div>

            {/* Category Table */}
            <div className="bg-white rounded-2xl p-7 border border-gray-100 shadow-sm">

                <h2 className="text-xl font-bold text-[#203047] mb-7">
                    All Categories
                </h2>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">

                        <thead>
                            <tr className="bg-gray-50 text-gray-500 text-sm">
                                <th className="px-5 py-5">IMAGE</th>
                                <th className="px-5 py-5">CATEGORY NAME</th>
                                <th className="px-5 py-5">STATUS</th>
                                <th className="px-5 py-5">CATEGORY ID</th>
                                <th className="px-5 py-5 text-center">ACTIONS</th>
                            </tr>
                        </thead>

                        <tbody>

                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-16 text-gray-500">
                                        Loading categories...
                                    </td>
                                </tr>
                            ) : categories.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="py-20 text-center">
                                        <FolderOpen
                                            size={45}
                                            className="mx-auto text-gray-300 mb-5"
                                        />
                                        <h3 className="text-lg font-semibold text-gray-500">
                                            No data found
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
                                        className="border-b border-gray-100 hover:bg-gray-50"
                                    >

                                        <td className="px-5 py-4">
                                            {category.image ? (
                                                <img
                                                    src={category.image}
                                                    alt={category.name}
                                                    className="w-14 h-14 object-cover rounded-lg"
                                                />
                                            ) : (
                                                <div className="w-14 h-14 bg-gray-100 rounded-lg flex items-center justify-center">
                                                    <ImagePlus className="text-gray-400" />
                                                </div>
                                            )}
                                        </td>

                                        <td className="px-5 py-5 font-semibold text-gray-700">
                                            {category.name}
                                        </td>


                                        <td className="px-4 py-3">
                                            <button
                                                onClick={() => handleStatusChange(category)}
                                                className={`px-3 py-1 rounded-full text-sm font-medium ${category.status
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-red-100 text-red-700"
                                                    }`}
                                            >
                                                {category.status ? "Active" : "Inactive"}
                                            </button>
                                        </td>


                                        <td className="px-5 py-5 text-gray-500 text-sm">
                                            {category._id}
                                        </td>

                                        <td className="px-5 py-5">
                                            <div className="flex items-center justify-center gap-2">

                                                {/* View */}
                                                <button
                                                    onClick={() => handleView(category)}
                                                    className="p-2 rounded-lg text-teal-600 bg-teal-50 hover:bg-teal-100"
                                                    title="View Category"
                                                >
                                                    <Eye size={18} />
                                                </button>

                                                {/* Edit */}
                                                <button
                                                    onClick={() => handleEdit(category)}
                                                    className="p-2 rounded-lg text-blue-600 bg-blue-50 hover:bg-blue-100"
                                                    title="Edit Category"
                                                >
                                                    <Pencil size={18} />
                                                </button>

                                                {/* Delete */}
                                                <button
                                                    onClick={() => handleDelete(category._id)}
                                                    className="p-2 rounded-lg text-red-500 bg-red-50 hover:bg-red-100"
                                                    title="Delete Category"
                                                >
                                                    <Trash2 size={18} />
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
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

                    <div className="bg-white w-[500px] rounded-2xl p-7 shadow-xl max-h-[90vh] overflow-y-auto">

                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-[#203047]">
                                {editCategory ? "Edit Category" : "Add New Category"}
                            </h2>
                            <button
                                onClick={() => {
                                    setShowModal(false);
                                    setEditCategory(null);
                                    resetForm();
                                }}
                            >
                                <X size={23} className="text-gray-500" />
                            </button>
                        </div>

                        <form onSubmit={handleAddCategory}>

                            {/* Name */}
                            <label className="block text-sm font-semibold mb-2">
                                Category Name *
                            </label>

                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter category name"
                                className="w-full border border-gray-200 rounded-lg p-3 outline-none focus:border-[#009b8c] mb-5"
                            />

                            {/* Description */}
                            <label className="block text-sm font-semibold mb-2">
                                Description
                            </label>

                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Enter category description"
                                rows="3"
                                className="w-full border border-gray-200 rounded-lg p-3 outline-none focus:border-[#009b8c] mb-5"
                            />

                            {/* Image Upload */}
                            <label className="block text-sm font-semibold mb-2">
                                Category Image *
                            </label>

                            <label className="border-2 border-dashed border-gray-300 rounded-xl p-5 flex flex-col items-center justify-center cursor-pointer hover:border-[#009b8c]">

                                {preview ? (
                                    <img
                                        src={preview}
                                        alt="Preview"
                                        className="w-32 h-32 object-cover rounded-lg"
                                    />
                                ) : (
                                    <>
                                        <ImagePlus size={40} className="text-[#009b8c] mb-3" />

                                        <p className="text-gray-600 font-medium">
                                            Click to upload image
                                        </p>

                                        <p className="text-gray-400 text-sm mt-1">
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
                                <p className="text-sm text-gray-500 mt-2">
                                    Selected: {image.name}
                                </p>
                            )}

                            {/* Buttons */}
                            <div className="flex justify-end gap-3 mt-7">

                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowModal(false);
                                        resetForm();
                                    }}
                                    className="px-5 py-3 rounded-lg bg-gray-100 text-gray-600"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-5 py-3 rounded-lg bg-[#009b8c] text-white font-semibold"
                                >
                                    {saving ? "Saving..." : editCategory ? "Update Category" : "Save Category"}
                                </button>

                            </div>

                        </form>
                    </div>
                </div>
            )}


            {viewCategory && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

                    <div className="bg-white w-[450px] rounded-2xl p-7 shadow-xl">

                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-[#203047]">
                                Category Details
                            </h2>

                            <button onClick={() => setViewCategory(null)}>
                                <X size={23} className="text-gray-500" />
                            </button>
                        </div>

                        {viewCategory.image && (
                            <img
                                src={viewCategory.image}
                                alt={viewCategory.name}
                                className="w-full h-48 object-cover rounded-xl mb-5"
                            />
                        )}

                        <div className="space-y-4">

                            <div>
                                <p className="text-sm text-gray-400">Category Name</p>
                                <p className="font-semibold text-gray-700">
                                    {viewCategory.name}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-400">Description</p>
                                <p className="text-gray-700">
                                    {viewCategory.description || "No description"}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-400">Category ID</p>
                                <p className="text-sm text-gray-600 break-all">
                                    {viewCategory._id}
                                </p>
                            </div>

                        </div>

                        <button
                            onClick={() => setViewCategory(null)}
                            className="w-full mt-7 bg-[#009b8c] text-white py-3 rounded-lg font-semibold"
                        >
                            Close
                        </button>

                    </div>
                </div>
            )}


        </div>
    );
}

export default Category;
