import { z } from "zod";

const ItemSchema = z.object({
    name: z
        .string({
            error: "Item name is required",
        })
        .trim()
        .min(1, {
            message: "Item name cannot be empty",
        })
        .max(100, {
            message: "Item name cannot exceed 100 characters",
        }),

    description: z
        .string({
            error: "Description is required",
        })
        .trim()
        .min(1, {
            message: "Description cannot be empty",
        })
        .max(1000, {
            message: "Description cannot exceed 1000 characters",
        }),

    category: z
        .string({
            error: "Category is required",
        })
        .trim()
        .min(1, {
            message: "Category cannot be empty",
        }),

    image: z
        .string()
        .url({
            message: "Image must be a valid URL",
        })
        .optional(),

    video: z
        .string()
        .url({
            message: "Video must be a valid URL",
        })
        .optional(),

    price: z
        .number({
            error: "Price is required",
        })
        .min(0, {
            message: "Price cannot be negative",
        }),

    cookingTime: z
        .number({
            error: "Cooking time is required",
        })
        .min(0, {
            message: "Cooking time cannot be negative",
        }),

    discountPercentage: z
        .number({
            error: "Discount must be a valid number",
        })
        .min(0, {
            message: "Discount cannot be negative",
        })
        .max(100, {
            message: "Discount cannot exceed 100%",
        })
        .default(0),

    isAvailable: z.boolean().default(false),

    isFeatured: z.boolean().default(false),
});

export const FoodItemValidationSchema = ItemSchema;

export type FoodItemInterface = z.infer<typeof ItemSchema>;