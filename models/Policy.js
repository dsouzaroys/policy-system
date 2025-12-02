import mongoose from 'mongoose';
import aggregatePaginate from "mongoose-aggregate-paginate-v2";

const policySchema = new mongoose.Schema({
    policyNumber: {
        type: String,
        required: true,
        unique: true,
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    policyStartDate: {
        type: Date,
        required: true,
    },
    policyEndDate: {
        type: Date,
        required: true,
    },
    policyType: {
        type: String,
    },
    policyMode: {
        type: String,
    },
    csr: {
        type: String,
    },

    categoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PolicyCategory',
        required: true,
    },
    carrierId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PolicyCarrier',
        required: true,
    },
    accountId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
    },
    agentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'agent',
    },
    premiumAmount: Number,
    status: {
        type: String,
        enum: ['Active', 'Expired', 'Cancelled'],
        default: 'Active',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

policySchema.plugin(aggregatePaginate);
export default mongoose.model('Policy', policySchema);