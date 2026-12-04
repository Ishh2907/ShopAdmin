
import ProductModel from "../models/product.model.js";
import uploadImage from "../utils/uploadImage.js";

// CREATE PRODUCT
export const create = async (req, res) => {
    try {
        const file = await uploadImage(req, res, "products");

        const {
            name,
            price,
            description,
            sku,
            sale,
            color,
            fabric,
            sizechart,
            discount,
            category,
            stock
        } = req.body;

        if (!file) {
            return res.status(400).json({
                message: "Product image is required",
                success: false
            });
        }

        // Convert sizechart string into array
        const parsedSizechart = sizechart
            ? JSON.parse(sizechart)
            : [];

        const product = await ProductModel.create({
            name,
            price: Number(price),
            description,
            sku,
            color,
            fabric,
            sizechart: parsedSizechart,
            images: [file.path],
            thumbnail: file.path,
            discount: Number(discount || 0),
            category,
            stock: stock === undefined ? true : stock === "true",
            isActive: req.body.isActive === "true",
            isFeatured: req.body.isFeatured === "true",
            isNewArrival: req.body.isNewArrival === "true",
            isBestSeller: req.body.isBestSeller === "true",
            isSale: req.body.isSale === "true",
        });

        res.status(201).json({
            message: "Product created successfully",
            success: true,
            data: product
        });

    } catch (error) {
        res.status(error.code === 11000 ? 409 : 500).json({
            message: error.code === 11000
                ? "Product name or SKU already exists"
                : error.message,
            success: false
        });
    }
};


// READ ALL PRODUCTS
export const read = async (req, res) => {
    try {
        let { page = 1, limit = 10 } = req.query;
        page = Number(page);
        limit = Number(limit);

        page = page < 1 || !Number.isInteger(page) ? 1 : page;
        limit = limit < 1 || !Number.isInteger(limit) ? 10 : limit;

        limit = Math.min(limit, 100); // Limit the maximum number of products per page to 100

        const skip = (page - 1) * limit;
        const products = await ProductModel.find()
            .populate("category")
            .skip(skip)
            .limit(limit);

        const totalProducts = await ProductModel.countDocuments();
        const totalPages = Math.ceil(totalProducts / limit);

        res.status(200).json({
            message: "Products fetched successfully",
            success: true,
            data: products,
            total: totalProducts,
            pagination: {
                currentPage: page,
                limit,
                totalPages,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
            success: false
        });
    }
};


// READ PRODUCT BY ID
export const readById = async (req, res) => {
    try {
        const id = req.params.id;

        const product = await ProductModel.findById(id)
            .populate("category");

        if (!product) {
            return res.status(404).json({
                message: "Product not found",
                success: false
            });
        }

        res.status(200).json({
            message: "Product fetched successfully",
            success: true,
            data: product
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
            success: false
        });
    }
};


// DELETE PRODUCT
export const deleteById = async (req, res) => {
    try {
        const id = req.params.id;

        const product = await ProductModel.findByIdAndDelete(id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found",
                success: false
            });
        }

        res.status(200).json({
            message: "Product deleted successfully",
            success: true,
            data: product
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
            success: false
        });
    }
};


// UPDATE PRODUCT ACTIVE / INACTIVE
export const statusUpdate = async (req, res) => {
    try {
        const id = req.params.id;
        const { isActive } = req.body;

        const product = await ProductModel.findByIdAndUpdate(
            id,
            { isActive: isActive },
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(404).json({
                message: "Product not found",
                success: false
            });
        }

        res.status(200).json({
            message: "Product status updated successfully",
            success: true,
            data: product
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
            success: false
        });
    }
};


// UPDATE PRODUCT
export const updateByID = async (req, res) => {
    try {
        const id = req.params.id;

        const product = await ProductModel.findById(id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found",
                success: false
            });
        }

        const {
            name,
            price,
            description,
            sku,
            sale,
            color,
            fabric,
            sizechart,
            discount,
            category,
            stock
        } = req.body;

        // Update only provided fields
        if (name !== undefined) product.name = name;
        if (price !== undefined) product.price = Number(price);
        if (description !== undefined) product.description = description;
        if (sku !== undefined) product.sku = sku;
        if (sale !== undefined) product.sale = sale === "true";
        if (color !== undefined) product.color = color;
        if (fabric !== undefined) product.fabric = fabric;
        if (sizechart !== undefined) {
            product.sizechart = JSON.parse(sizechart);
        }
        if (discount !== undefined) product.discount = Number(discount);
        if (category !== undefined) product.category = category;
        if (stock !== undefined) product.stock = stock === "true";

        // Upload new image only if selected
        const file = await uploadImage(req, res, "products");

        if (file) {
            product.thumbnail = file.path;
            product.images = [file.path];
        }
        if (req.body.isActive !== undefined)
            product.isActive = req.body.isActive === "true";

        if (req.body.isFeatured !== undefined)
            product.isFeatured = req.body.isFeatured === "true";

        if (req.body.isNewArrival !== undefined)
            product.isNewArrival = req.body.isNewArrival === "true";

        if (req.body.isBestSeller !== undefined)
            product.isBestSeller = req.body.isBestSeller === "true";

        if (req.body.isSale !== undefined)
            product.isSale = req.body.isSale === "true";

        // Save triggers schema validation and slug pre-validate hook
        await product.save();

        res.status(200).json({
            message: "Product updated successfully",
            success: true,
            data: product
        });

    } catch (error) {
        res.status(error.code === 11000 ? 409 : 500).json({
            message: error.code === 11000
                ? "Product name or SKU already exists"
                : error.message,
            success: false
        });
    }
};
