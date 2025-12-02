import mongoose from 'mongoose';
import aggregatePaginate from "mongoose-aggregate-paginate-v2";

const policyCategorySchema = new mongoose.Schema({
    categoryName: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    description: String,
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

policyCategorySchema.plugin(aggregatePaginate);
export default mongoose.model('PolicyCategory', policyCategorySchema);