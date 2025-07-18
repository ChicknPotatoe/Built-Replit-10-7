import { db } from "./db";
import { portfolioItems, reviews, builders } from "@shared/schema";
import { randomUUID } from "crypto";

const samplePortfolioItems = [
  {
    title: "Handcrafted Oak Dining Table",
    description: "A beautiful 8-person dining table made from reclaimed oak with a natural finish.",
    category: "dining",
    materials: ["Oak", "Steel", "Natural Oil"],
    price: 1200
  },
  {
    title: "Modern Walnut Coffee Table",
    description: "Sleek mid-century modern coffee table with tapered legs and clean lines.",
    category: "living",
    materials: ["Walnut", "Steel Legs"],
    price: 800
  },
  {
    title: "Custom Kitchen Island",
    description: "Large kitchen island with built-in storage and breakfast bar seating.",
    category: "kitchen",
    materials: ["Maple", "Granite", "Steel"],
    price: 2500
  },
  {
    title: "Rustic Bookshelf",
    description: "Floor-to-ceiling bookshelf with adjustable shelves and rustic finish.",
    category: "storage",
    materials: ["Pine", "Iron Hardware"],
    price: 600
  },
  {
    title: "Live Edge Desk",
    description: "Unique desk featuring live edge wood and industrial steel frame.",
    category: "office",
    materials: ["Live Edge Maple", "Steel"],
    price: 950
  }
];

const sampleReviews = [
  {
    rating: 5,
    comment: "Absolutely fantastic work! The dining table exceeded all expectations. Beautiful craftsmanship and attention to detail.",
    buyerName: "Sarah Johnson"
  },
  {
    rating: 5,
    comment: "Professional service from start to finish. The custom bookshelf fits perfectly in our home office.",
    buyerName: "Mike Chen"
  },
  {
    rating: 4,
    comment: "Great quality furniture and fair pricing. Delivery was on time and the piece was well-protected.",
    buyerName: "Emma Williams"
  },
  {
    rating: 5,
    comment: "Incredible attention to detail and excellent communication throughout the project. Highly recommend!",
    buyerName: "David Rodriguez"
  },
  {
    rating: 4,
    comment: "Beautiful work on our kitchen island. The storage solutions were exactly what we needed.",
    buyerName: "Lisa Thompson"
  }
];

async function seedPortfolioData() {
  console.log("Seeding portfolio and review data...");
  
  // Get all builders
  const allBuilders = await db.select().from(builders);
  console.log(`Found ${allBuilders.length} builders`);
  
  // Clear existing portfolio items
  await db.delete(portfolioItems);
  
  let portfolioCount = 0;
  
  // Add portfolio items for each builder
  for (const builder of allBuilders) {
    // Each builder gets 2-4 random portfolio items
    const itemCount = Math.floor(Math.random() * 3) + 2;
    const selectedItems = samplePortfolioItems
      .sort(() => Math.random() - 0.5)
      .slice(0, itemCount);
    
    for (const item of selectedItems) {
      await db.insert(portfolioItems).values({
        builderId: builder.id,
        title: item.title,
        description: item.description,
        imageUrl: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 100000000)}?ixlib=rb-4.0.3&w=400&h=300&fit=crop`,
        category: item.category,
        materials: item.materials,
        price: item.price.toString()
      });
      portfolioCount++;
    }
    
    // Skip reviews for now - they require actual orders to exist
  }
  
  console.log(`Successfully seeded ${portfolioCount} portfolio items`);
  console.log("Portfolio seeding completed");
}

seedPortfolioData().catch(console.error);