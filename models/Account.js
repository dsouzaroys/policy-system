import mongoose from 'mongoose';
import aggregatePaginate from "mongoose-aggregate-paginate-v2";

const accountSchema = new mongoose.Schema({
    accountName: {
        type: String,
        required: true,
        trim: true,
    },
    account_type: {
        type: String,
    },
    status: {
        type: String,
        enum: ['Active', 'Inactive', 'Suspended'],
        default: 'Active',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

accountSchema.plugin(aggregatePaginate);
export default mongoose.model('Account', accountSchema);
