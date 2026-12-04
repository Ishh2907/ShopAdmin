import mongoose from "mongoose";
import slugify from "slugify";

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        unique: true,
        required: [true, "product name is required"],
        trim: true,
    },
    slug: {
        type: String,
        unique: true,
        required: [true, "product name is required"],
        trim: true,
    },
    price: {
        type: Number,
        required: [true, "product price is required"],
        min: 0
    },
    description: {
        type: String,
        required: [true, "product description is required"],
    },
    sku: {
        type: String,
        required: [true, "product sku is required"],
        unique: true,
    },
    color: {
        type: String,
    },
    fabric: {
        type: String,
    },
    sizechart: [
        {
            size: {
                type: String,
                enum: ["S", "M", "L", "XL"],
            },
            bust: {
                type: Number,
            },
            waist: {
                type: Number,
            },
            hip: {
                type: Number,
            },
            length: {
                type: Number,
            },
        }
    ],
    images: {
        type: [String],
        required: [true, "product images are required"],
        default: [],
    },
    thumbnail: {
        type: String,
        required: [true, "product thumbnail is required"],
    },
    discount: {
        type: Number,
        default: 0,
        min: 0,
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "categories",
        required: [true, "product category is required"],
    },
    stock: {
        type: Boolean,
        required: [true, "product stock is required"],
        default: true,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    isFeatured: {
        type: Boolean,
        default: false
    },
    isNewArrival: {
        type: Boolean,
        default: false
    },
    isBestSeller: {
        type: Boolean,
        default: false
    },
    isSale: {
        type: Boolean,
        default: false
    },
},
    {
        timestamps: true,

    })

// Pre middleware
productSchema.pre("validate", function () {
    if (this.isModified("name") && this.name) {
        this.slug = slugify(this.name, {
            lower: true,
            trim: true,
        });
    }

});

const ProductModel = mongoose.model("products", productSchema);

export default ProductModel;
