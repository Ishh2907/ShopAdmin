import CategoryModel from "../models/category.model.js";
import uploadImage from "../utils/uploadImage.js";

export const create = async (req, res) => {
    try {

        // Upload image to Cloudinary
        const file = await uploadImage(req, res, "categories");

        const { name, description } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Category name is required",
                success: false
            });
        }

        if (!file) {
            return res.status(400).json({
                message: "Category image is required",
                success: false
            });
        }

        // Check duplicate category
        const existingCategory = await CategoryModel.findOne({
            name: name.trim()
        });

        if (existingCategory) {
            return res.status(409).json({
                message: "Category already exists",
                success: false
            });
        }

        // Save category in MongoDB
        const category = await CategoryModel.create({
            name: name.trim(),
            description,
            image: file.path
        });

        res.status(201).json({
            message: "Category created successfully",
            success: true,
            data: category
        });

    } catch (error) {

        console.log("Category Create Error:", error);

        res.status(500).json({
            message: error.message || "Internal Server Error",
            success: false
        });
    }
};


export const read = async (req, res) => {
    try {
        let { page = 1, limit = 10 } = req.query;
        page = Number(page);
        limit = Number(limit);

        page = page < 1 || !Number.isInteger(page) ? 1 : page;
        limit = limit < 1 || !Number.isInteger(limit) ? 10 : limit;

        limit = Math.min(limit, 100); // Limit the maximum number of products per page to 100

        const skip = (page - 1) * limit;
            

        const categories = await CategoryModel
            .find()
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);


        console.log(categories);
        console.log(categories)

        const totalCategories = await CategoryModel.countDocuments();

        const totalPages = Math.ceil(totalCategories / limit);
        res.status(200).json({
            message: "Categories fetched successfully",
            success: true,
            data: categories,
            total: totalCategories,
            pagination: {
                currentPage: page,
                limit,
                totalPages,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1
            }
        })
    }catch (error) {
         res.status(500).json({
            message:error.message || "Internal Server Error",
            success: false
        })

        
    }
}

export const readById = async (req, res) => {
    try {
        console.log(req.params);
        const id = req.params.id;
        const category = await CategoryModel.findById({ _id: id });
        if (!category) {
            return res.status(404).json({
                message: "Category not found",
                success: false
            });
        }
        res.status(200).json({
            message: "Category fetched successfully",
            success: true,
            data: category
        });
    } catch (error) {
        res.status(500).json({
            message: error.message || "Internal Server Error",
            success: false
        });
    }
};

export const deleteById = async (req, res) => {
    try {
        const id = req.params.id;
        const category = await CategoryModel.findByIdAndDelete({ _id: id });
        if (!category) {
            return res.status(404).json({
                message: "Category not found",
                success: false
            });
        }
        await CategoryModel.deleteOne({ _id: id });
        res.status(200).json({
            message: "Category deleted successfully",
            success: true,
            data: category
        });
    } catch (error) {
        res.status(500).json({
            message: error.message || "Internal Server Error",
            success: false
        });
    }
};

export const statusUpdate = async (req, res) => {
    try {
        const id = req.params.id;
        const { status } = req.body;

        const category = await CategoryModel.findByIdAndUpdate(
            id,
            { status },
            { new: true, runValidators: true }
        );

        if (!category) {
            return res.status(404).json({
                message: "Category not found",
                success: false
            });
        }

        res.status(200).json({
            message: "Category status updated successfully",
            success: true,
            data: category
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
            success: false
        });
    }
};


export const updateByID = async (req, res) => {
    try {
        const id = req.params.id;
        const { name, description } = req.body;

        const updateData = {
            name,
            description
        };

        const file = await uploadImage(req, res, "categories");

        if (file) {
            updateData.image = file.path;
        }

        const category = await CategoryModel.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!category) {
            return res.status(404).json({
                message: "Category not found",
                success: false
            });
        }

        res.status(200).json({
            message: "Category updated successfully",
            success: true,
            data: category
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
            success: false
        });
    }
};
