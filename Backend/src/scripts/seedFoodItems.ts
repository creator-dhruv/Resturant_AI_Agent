import "../config/env.js";
import dbconnect from "../utils/dbconnect.js";
import { FoodItem } from "../models/FoodItem.model.js";

const categories = [
  "Indian",
  "Chinese",
  "Italian",
  "Mexican",
  "Japanese",
  "Thai",
  "American",
  "Dessert",
  "Beverages",
  "Breakfast",
  "Salad",
  "Seafood",
  "BBQ",
] as const;

const dishTemplates: Record<(typeof categories)[number], string[]> = {
  Indian: [
    "Paneer Butter Masala",
    "Chicken Biryani",
    "Dal Makhani",
    "Masala Dosa",
    "Palak Paneer",
    "Butter Chicken",
    "Veg Pulao",
    "Chole Bhature",
    "Matar Paneer",
    "Shahi Paneer",
    "Plain Roti",
    "Butter Roti",
    "Hyderabadi Biryani",
    "Aloo Gobi",
    "Pav Bhaji",
    "Rajma Chawal",
  ],
  Chinese: [
    "Veg Fried Rice",
    "Chicken Manchurian",
    "Hakka Noodles",
    "Schezwan Fried Rice",
    "Chilli Paneer",
    "Spring Rolls",
    "Hot and Sour Soup",
    "Kung Pao Chicken",
    "Dim Sum Platter",
    "Mapo Tofu",
  ],
  Italian: [
    "Margherita Pizza",
    "Farmhouse Pizza",
    "Pasta Alfredo",
    "Penne Arrabiata",
    "Lasagna",
    "Risotto",
    "Bruschetta",
    "Tiramisu Cup",
    "Garlic Bread",
    "Caprese Salad",
  ],
  Mexican: [
    "Chicken Tacos",
    "Veg Burrito Bowl",
    "Nachos Supreme",
    "Quesadilla",
    "Enchiladas",
    "Guacamole and Chips",
    "Mexican Rice",
    "Fajita Wrap",
  ],
  Japanese: [
    "Chicken Teriyaki Bowl",
    "Veg Sushi Roll",
    "Ramen Bowl",
    "Katsu Curry",
    "Miso Soup",
    "Yakitori Skewers",
    "Tempura Platter",
    "Onigiri Set",
  ],
  Thai: [
    "Pad Thai",
    "Green Curry",
    "Tom Yum Soup",
    "Thai Basil Fried Rice",
    "Massaman Curry",
    "Papaya Salad",
    "Red Curry Noodles",
  ],
  American: [
    "Classic Burger",
    "Cheese Burger",
    "BBQ Chicken Wings",
    "Mac and Cheese",
    "Loaded Fries",
    "Club Sandwich",
    "Caesar Wrap",
    "Grilled Chicken Steak",
  ],
  Dessert: [
    "Chocolate Brownie",
    "Vanilla Ice Cream",
    "Gulab Jamun",
    "Rasmalai",
    "Cheesecake Slice",
    "Fruit Custard",
    "Molten Lava Cake",
    "Kulfi Falooda",
  ],
  Beverages: [
    "Mango Lassi",
    "Cold Coffee",
    "Fresh Lime Soda",
    "Masala Chai",
    "Iced Tea",
    "Watermelon Juice",
    "Oreo Milkshake",
    "Green Smoothie",
  ],
  Breakfast: [
    "Masala Omelette",
    "Poha",
    "Upma",
    "French Toast",
    "Pancake Stack",
    "Avocado Toast",
    "Paratha with Curd",
    "Idli Sambar",
  ],
  Salad: [
    "Greek Salad",
    "Garden Fresh Salad",
    "Quinoa Salad Bowl",
    "Chicken Caesar Salad",
    "Fruit Salad Bowl",
    "Protein Power Bowl",
  ],
  Seafood: [
    "Grilled Fish Fillet",
    "Prawn Curry",
    "Fish and Chips",
    "Garlic Butter Prawns",
    "Crab Soup",
    "Tuna Sandwich",
  ],
  BBQ: [
    "Smoked Ribs",
    "BBQ Paneer Skewers",
    "Grilled Lamb Chops",
    "Charcoal Chicken",
    "BBQ Corn",
    "Seekh Kebab Platter",
  ],
};

const tagsByCategory: Record<(typeof categories)[number], string[]> = {
  Indian: ["spicy", "vegetarian", "comfort food"],
  Chinese: ["quick", "spicy", "noodles"],
  Italian: ["cheesy", "comfort food"],
  Mexican: ["spicy", "wrap"],
  Japanese: ["light", "rice bowl"],
  Thai: ["spicy", "curry"],
  American: ["burger", "grilled"],
  Dessert: ["sweet", "cold"],
  Beverages: ["cold", "refreshing"],
  Breakfast: ["morning", "light"],
  Salad: ["healthy", "light"],
  Seafood: ["protein", "grilled"],
  BBQ: ["grilled", "smoky"],
};

function buildDishes(count: number) {
  const dishes = [];
  let index = 0;

  while (dishes.length < count) {
    for (const category of categories) {
      if (dishes.length >= count) break;

      const names = dishTemplates[category];
      const baseName = names[index % names.length];
      const variant = index >= names.length ? ` Special ${Math.floor(index / names.length) + 1}` : "";
      const name = `${baseName}${variant}`;

      const price = 80 + ((index * 37) % 920);
      const cookingTime = 5 + ((index * 11) % 40);
      const discountPercentage = index % 5 === 0 ? (index % 4) * 5 + 10 : index % 7 === 0 ? 15 : 0;

      dishes.push({
        name,
        description: `A delicious ${category.toLowerCase()} dish prepared fresh with quality ingredients. Tags: ${tagsByCategory[category].join(", ")}.`,
        category,
        price,
        cookingTime,
        discountPercentage,
        isAvailable: true,
        isFeatured: index % 10 === 0,
        image: `https://picsum.photos/seed/${encodeURIComponent(name)}/400/300`,
      });

      index++;
    }
  }

  return dishes.slice(0, count);
}

async function seedFoodItems() {
  await dbconnect();

  const dishes = buildDishes(100);
  const existingCount = await FoodItem.countDocuments();

  if (existingCount >= 100) {
    console.log(`Database already has ${existingCount} dishes. Skipping seed.`);
    console.log("To reseed, delete existing food items first.");
    process.exit(0);
  }

  const created = await FoodItem.insertMany(dishes);

  console.log(`Seeded ${created.length} dishes successfully.`);
  console.log(`Total dishes in database: ${await FoodItem.countDocuments()}`);
  process.exit(0);
}

seedFoodItems().catch((error) => {
  console.error("Failed to seed food items:", error);
  process.exit(1);
});
