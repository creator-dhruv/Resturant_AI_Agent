import mongoose, { Schema, Document } from "mongoose";

interface OrderInterface extends Document {
    merchantID: mongoose.Types.ObjectId;
    mobileNumber: number;
    name: string;
    tableNumber?: number;
    roomNumber?: number;
    items: {
        itemID: mongoose.Types.ObjectId;
        quantity: number;
    }[];
}


const FoodOrderSchema = new Schema<OrderInterface>({
    merchantID: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Merchant"
    },
    name: {
        type: String,
        required: true
    },
    mobileNumber: {
        type: Number,
        required: true
    },
    tableNumber: {
        type: Number
    },
    roomNumber: {
        type: Number
    },
    items: {
        type: [
            {
                itemID: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "FoodItem"
                },
                quantity: {
                    type: Number,
                    required: true
                }
            }
        ]
    }
})


export const FoodOrder = mongoose.model<OrderInterface>(
    "FoodOrder",
    FoodOrderSchema
)