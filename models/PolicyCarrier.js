import mongoose from 'mongoose';
import aggregatePaginate from "mongoose-aggregate-paginate-v2";

const policyCarrierSchema = new mongoose.Schema({
    companyName: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    contactEmail: String,
    phone: String,
    address: String,
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

policyCarrierSchema.plugin(aggregatePaginate);
export default mongoose.model('PolicyCarrier', policyCarrierSchema);