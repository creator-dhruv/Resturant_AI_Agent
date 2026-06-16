import { z } from "zod";

const objectID = z.string().regex(
    /^[0-9a-fA-F]{24}$/,
    {
        message: "Invalid MongoDB ObjectId",
    }
);

const OrderSchema = z.object({
    merchantID: objectID,

    mobileNumber: z
        .string({
            error: "Mobile number is required",
        })
        .regex(/^[6-9]\d{9}$/, {
            message: "Must be a valid 10-digit Indian mobile number",
        }),

    name: z
        .string({
            error: "Customer name is required",
        })
        .trim()
        .min(2, {
            message: "Name must be at least 2 characters long",
        })
        .max(20, {
            message: "Name cannot exceed 20 characters",
        }),

    tableNumber: z
        .coerce
        .number({
            error: "Table number must be a valid number",
        })
        .int({
            message: "Table number must be a whole number",
        })
        .positive({
            message: "Table number must be greater than 0",
        })
        .optional(),

    roomNumber: z
        .coerce
        .number({
            error: "Room number must be a valid number",
        })
        .int({
            message: "Room number must be a whole number",
        })
        .positive({
            message: "Room number must be greater than 0",
        })
        .optional(),

    items: z
        .array(
            z.object({
                itemID: objectID,

                quantity: z
                    .coerce
                    .number({
                        error: "Quantity must be a valid number",
                    })
                    .int({
                        message: "Quantity must be a whole number",
                    })
                    .positive({
                        message: "Quantity must be greater than 0",
                    }),
            })
        )
        .min(1, {
            message: "At least one item is required",
        }),
});


export const FoodOrderValidationSchema = OrderSchema;

export type FoodOrderInterface = z.infer<typeof OrderSchema>