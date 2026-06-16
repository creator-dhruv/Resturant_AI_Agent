import { tool } from "@langchain/core/tools";
import { FoodItem } from "../../models/FoodItem.model.js";
import z from "zod";


const prompts = {
    searchFoodItems: {
        description: `
Purpose:
- Search food items using a category, food name, keyword, or tag.

Trigger this tool if the user's intent includes:
- search for food items
- browse menu items
- find dishes by name
- find foods in a category
- search by cuisine
- search by keyword
- search by tag
- discover available menu items

Examples:
- "Show me pizzas"
- "What burgers are available?"
- "List desserts"
- "Do you have Chinese food?"
- "Show Indian dishes"
- "Find paneer dishes"
- "Search for biryani"
- "Show chicken items"
- "Do you have spicy food?"
- "Show vegetarian options"

Input:
- query: string
- Can be a category, dish name, ingredient keyword, cuisine, or tag.

Matching Behavior:
- Case-insensitive search.
- Supports partial matching.
- Searches across:
  - Food name
  - Category
  - Tags

Examples of matching:
- Query: "paneer"
  Returns:
  - Paneer Butter Masala
  - Paneer Korma
  - Matar Paneer
  - Shahi Paneer

- Query: "pizza"
  Returns:
  - Margherita Pizza
  - Veg Pizza
  - Farmhouse Pizza

- Query: "indian"
  Returns:
  - All items in the Indian category.

- Query: "spicy"
  Returns:
  - All food items tagged as spicy.

Returns:
- Matching food items.
- Empty array if no matches are found.
`,
        searchQueryDescription: `Search term used to find food items.

Can be:
- Food name (e.g. "Paneer Butter Masala", "Biryani", "Pizza")
- Partial food name (e.g. "paneer", "chicken", "burger")
- Category name (e.g. "Indian", "Chinese", "Dessert", "Beverages")

Examples:
- "paneer" → Paneer Butter Masala, Matar Paneer, Shahi Paneer
- "pizza" → Margherita Pizza, Farmhouse Pizza
- "indian" → all Indian dishes
`
    },
    searchByCookingTime: {
        description: `
Purpose:
- Find food items based on preparation or cooking time.

Trigger this tool if the user's intent includes:
- fast food preparation
- quick meals
- ready in X minutes
- cooking time filter

Examples:
- "Show food ready in 15 minutes"
- "Quick meals"
- "Fastest dishes"
- "Food under 20 minutes"

Returns:
- Food items matching the requested preparation time.
`
    },
    searchByPrice: {
        description: `
Purpose:
- Find food items within a price range or budget.

Trigger this tool if the user's intent includes:
- cheapest food
- affordable food
- budget meals
- food under a certain amount
- expensive dishes
- price filtering

Examples:
- "Show food under ₹200"
- "What can I get for ₹300?"
- "Cheap food options"
- "Show premium dishes"
- "Food between ₹200 and ₹500"

Returns:
- Food items matching the specified price criteria.
`
    },
    searchByDiscount: {
        description: `
Purpose:
- Find food items that currently have discounts or offers.

Trigger this tool if the user's intent includes:
- discounted food
- offers
- deals
- promotions
- best discounts
- sale items

Examples:
- "Show discounted items"
- "Any offers available?"
- "Food with 20% off"
- "Best deals today"

Returns:
- Food items with active discounts.
`
    },
}

const searchFoodItems = tool(
    async ({ query }: { query: string }) => {
        const FoodItemList = await FoodItem.find({
            $or: [
                { name: { $regex: query, $options: "i" }, isAvailable: true },
                { category: { $regex: query, $options: "i" }, isAvailable: true },
                { description: { $regex: query, $options: "i" }, isAvailable: true },
            ]
        }).limit(5)

        return {
            message: FoodItemList.length
                ? "Successfully fetched food items"
                : "No matching food items found",
            data: FoodItemList,
        };
    },
    {
        name: "SearchFoodItems",
        description: prompts.searchFoodItems.description,
        schema: z.object({
            query: z.string().trim().min(2).describe(prompts.searchFoodItems.searchQueryDescription),
        }),
    }
)


const searchByPrice = tool(
    async ({ min, max }: { min?: number, max?: number }) => {
        const query: any = {
            isAvailable: true,
            price: {
                $lte: 0,
                $gte: 0
            }
        }
        if (!min && !max) {
            return
        }
        if (max) {
            query.price.$lte = max;
        }
        if (min) {
            query.price.$gte = min;
        }

        const FoodItemList = await FoodItem.find(query).limit(5)

        return {
            message: FoodItemList.length
                ? "Successfully fetched food items"
                : "No matching food items found",
            data: FoodItemList,
        };
    },
    {
        name: "SearchByPrice",
        description: prompts.searchByPrice.description,
        schema: z.object({
            min: z.number().min(0).optional(),
            max: z.number().min(0).optional(),
        }),
    }
)


const searchByDiscount = tool(
    async ({ minDiscount = 1 }: { minDiscount?: number }) => {
        const foodItems = await FoodItem.find({
            isAvailable: true,
            discountPercentage: {
                $gte: minDiscount,
            },
        }).limit(5)

        return {
            message: foodItems.length
                ? "Successfully fetched discounted items"
                : "No discounted items found",
            data: foodItems,
        };
    },
    {
        name: "SearchByDiscount",
        description: prompts.searchByDiscount.description,
        schema: z.object({
            minDiscount: z.number().min(0).max(100).optional(),
        }),
    }
);


const searchByCookingTime = tool(
    async ({ maxTime }: { maxTime: number }) => {
        const foodItems = await FoodItem.find({
            isAvailable: true,
            cookingTime: {
                $lte: maxTime,
            },
        }).limit(5)

        return {
            message: foodItems.length
                ? "Successfully fetched food items"
                : "No matching food items found",
            data: foodItems,
        };
    },
    {
        name: "SearchByCookingTime",
        description: prompts.searchByCookingTime.description,
        schema: z.object({
            maxTime: z.number().min(1),
        }),
    }
);

export const tools = [searchFoodItems, searchByPrice, searchByDiscount, searchByCookingTime]

