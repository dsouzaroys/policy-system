import mongoose from 'mongoose';
import aggregatePaginate from "mongoose-aggregate-paginate-v2";

const messageSchema = new mongoose.Schema({
    messageId: {
        type: String,
        required: true,
        index: true,
    },
    content: {
        type: String,
        required: true,
    },
    scheduledFor: {
        type: Date,
        required: true,
        index: true,
    },
    status: {
        type: String,
        enum: ['scheduled', 'sent', 'failed', 'cancelled'],
        default: 'scheduled',
    },
    sentAt: {
        type: Date,
        default: null,
    },
    failedAt: {
        type: Date,
        default: null,
    },
    cancelledAt: {
        type: Date,
        default: null,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
        onUpdate: () => new Date(),
    },
    metadata: {
        type: mongoose.Schema.Types.Mixed,
        default: {},
    },
}, { timestamps: true });

messageSchema.plugin(aggregatePaginate);
export default mongoose.model('Message', messageSchema);