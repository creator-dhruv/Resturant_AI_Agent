import mongoose, { Schema } from "mongoose";
import { FoodItemInterface } from "../schemas/FoodItem.schema.js";


const FoodItemSchema = new Schema<FoodItemInterface>({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    category: {
        type: String,
        required: true,
        trim: true
    },
    image: {
        type: String
    },
    video: {
        type: String
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    cookingTime: {
        type: Number,
        required: true,
        min: 0
    },
    discountPercentage: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    isAvailable: {
        type: Boolean,
        default: false
    },
    isFeatured: {
        type: Boolean,
        default: false
    }
}, { timestamps: true })


FoodItemSchema.index({ isFeatured: 1 });
FoodItemSchema.index({ isAvailable: 1 });

export const FoodItem = mongoose.model<FoodItemInterface>(
    "foodItem",
    FoodItemSchema
)