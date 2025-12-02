import mongoose from 'mongoose';
import aggregatePaginate from "mongoose-aggregate-paginate-v2";


const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true,
        trim: true,
    },
    dateOfBirth: Date,
    address: String,
    phone: String,
    state: String,
    zipCode: String,
    email: {
        type: String,
        required: true,
    },
    gender: {
        type: String,
    },
    userType: {
        type: String,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

userSchema.plugin(aggregatePaginate);
export default mongoose.model('User', userSchema);