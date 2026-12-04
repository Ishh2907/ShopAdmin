import mongoose from "mongoose";
import slug from "slug";

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        unique: true,
        required: true,
        trim: true,
    },

    slug: {
        type: String,
        unique: true,
        trim: true,
    },

    description: {
        type: String,
        trim: true,
    },

    image: {
        type: String,
        default: "",
    },

    status: {
        type: Boolean,
        default: true,
    }

}, {
    timestamps: true,
});


// Pre middleware
categorySchema.pre("validate", function () {
    this.slug =slug(this.name, {
        lower: true,
        trim: true,
      });

});

const CategoryModel = mongoose.model("categories",categorySchema );

export default CategoryModel;