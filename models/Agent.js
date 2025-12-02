import mongoose from 'mongoose';
import aggregatePaginate from "mongoose-aggregate-paginate-v2";

const agentSchema = new mongoose.Schema({
    agentName: {
        type: String,
        required: true,
        trim: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

agentSchema.plugin(aggregatePaginate);
export default mongoose.model('Agent', agentSchema);