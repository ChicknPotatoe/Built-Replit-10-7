import { db } from "./db";
import { builders, users } from "@shared/schema";
import { eq } from "drizzle-orm";

const comprehensiveBuilders = [
  // From the spreadsheet data
  { name: "Woodcraft Furniture Co.", address: "4290 Socialville-Foster Rd", city: "Mason", state: "OH", zip: "45040", region: "Midwest", instagram: "https://www.instagram.com/woodcraftfurnitureonline", maturity: "Expert" },
  { name: "Hardwood Artisans", address: "32722 Carriage Hill Dr", city: "Elkwood", state: "VA", zip: "22718", region: "Southeast", instagram: "https://www.instagram.com/hardwoodartisans/", maturity: "Expert" },
  { name: "Center of the 4110 Hanson", address: "New Troy", city: "New Troy", state: "MI", zip: "49119", region: "Midwest", instagram: "", maturity: "Expert" },
  { name: "Iron Timber 23 S Poplar", address: "Osgood", city: "Osgood", state: "IN", zip: "47037", region: "Midwest", instagram: "https://instagram.com/irontimbers", maturity: "Professional" },
  { name: "Rob's Kentucky 2823 Lynx Louisville", address: "Louisville", city: "Louisville", state: "KY", zip: "40222", region: "Southeast", instagram: "", maturity: "Amateur" },
  { name: "Alis & Rob 4 N Chestnut Street", address: "Millersburg", city: "Millersburg", state: "OH", zip: "44654", region: "Midwest", instagram: "", maturity: "Expert" },
  { name: "Dan the Carpenter 53 Pleasant", address: "Lempster", city: "Lempster", state: "NH", zip: "03605", region: "Northeast", instagram: "", maturity: "Professional" },
  { name: "Blue Charter", address: "Not specific Mesa", city: "Mesa", state: "AZ", zip: "85210", region: "Southwest", instagram: "https://www.bluecharterwoodworking.com/", maturity: "Professional" },
  { name: "Wes Fine Wood & Furniture", address: "Not specific North Highlands", city: "North Highlands", state: "CA", zip: "95660", region: "West Coast", instagram: "", maturity: "Professional" },
  { name: "Matt Wood Carving & Design", address: "Not specific Elk Grove Village", city: "Elk Grove Village", state: "IL", zip: "60007", region: "Midwest", instagram: "", maturity: "Expert" },
  { name: "Boston Woodworking", address: "Not specific Boston", city: "Boston", state: "MA", zip: "", region: "Northeast", instagram: "https://www.bostonwoodworking.com/", maturity: "Professional" },
  { name: "Buckle & Son", address: "Not specific Nashville", city: "Nashville", state: "TN", zip: "", region: "Southeast", instagram: "", maturity: "Professional" },
  { name: "Lancaster Wood Shop", address: "Not specific Lancaster", city: "Lancaster", state: "PA", zip: "", region: "Northeast", instagram: "", maturity: "Professional" },
  { name: "Oregon Hart", address: "Not specific New Hampshire", city: "New Hampshire", state: "NH", zip: "", region: "Northeast", instagram: "", maturity: "Professional" },
  { name: "New Orleans Custom Woodwork", address: "Not specific New Orleans", city: "New Orleans", state: "LA", zip: "", region: "Southeast", instagram: "", maturity: "Professional" },
  { name: "Woodworking By Gary", address: "Not specific Tampa", city: "Tampa", state: "FL", zip: "", region: "Southeast", instagram: "", maturity: "Professional" },
  { name: "CookieVille Woodworking", address: "Not specific Cookeville", city: "Cookeville", state: "TN", zip: "", region: "Southeast", instagram: "", maturity: "Amateur" },
  { name: "Dusty Hollow Woodworking", address: "Not specific Charlotte", city: "Charlotte", state: "NC", zip: "", region: "Southeast", instagram: "", maturity: "Professional" },
  { name: "The Alabama Woodworker", address: "Not specific Birmingham", city: "Birmingham", state: "AL", zip: "", region: "Southeast", instagram: "", maturity: "Amateur" },
  { name: "Cherry Bros", address: "Not specific Connecticut", city: "Connecticut", state: "CT", zip: "", region: "Northeast", instagram: "", maturity: "Amateur" },
  { name: "Bluebird Woodworking", address: "Not specific", city: "Kentucky", state: "KY", zip: "", region: "Southeast", instagram: "", maturity: "Amateur" },
  { name: "Sawgrass Woodworks", address: "Not specific", city: "Florida", state: "FL", zip: "", region: "Southeast", instagram: "", maturity: "Amateur" },
  { name: "Wood Faced", address: "Not specific North Jersey", city: "North Jersey", state: "NJ", zip: "", region: "Northeast", instagram: "", maturity: "Amateur" },
  { name: "Nick Stone", address: "Not specific Connecticut", city: "Connecticut", state: "CT", zip: "", region: "Northeast", instagram: "", maturity: "Professional" },
  { name: "JM Fine Furniture", address: "Not specific San Jose", city: "San Jose", state: "CA", zip: "", region: "West Coast", instagram: "", maturity: "Expert" },
  { name: "Kevin Bubs 1st", address: "Maine St Brunswick", city: "Brunswick", state: "ME", zip: "4011", region: "Northeast", instagram: "", maturity: "Professional" },
  { name: "Nick Evans DIY", address: "Not specific Tallahassee", city: "Tallahassee", state: "FL", zip: "32301", region: "Southeast", instagram: "", maturity: "Professional" },
  { name: "Tiny Woods TBD", address: "Brooklyn", city: "Brooklyn", state: "NY", zip: "11201", region: "Northeast", instagram: "tiny_woods", maturity: "Professional" },
  { name: "Nashville Fire", address: "Nashville", city: "Nashville", state: "TN", zip: "37201", region: "Southeast", instagram: "", maturity: "Amateur" },
  { name: "Steel House Mills", address: "Not specific", city: "Pennsylvania", state: "PA", zip: "", region: "Northeast", instagram: "", maturity: "Professional" },
  { name: "Bayou Creek", address: "Not specific Mt. Juliet", city: "Mt. Juliet", state: "TN", zip: "", region: "Southeast", instagram: "", maturity: "Expert" },
  { name: "353 Woodworking", address: "Not specific Columbus", city: "Columbus", state: "OH", zip: "", region: "Midwest", instagram: "", maturity: "Professional" },
  { name: "Fir Birch Woodworking", address: "Not specific Vermont", city: "Vermont", state: "VT", zip: "", region: "Northeast", instagram: "", maturity: "Professional" },
  { name: "Halle Wood", address: "Not specific Miami", city: "Miami", state: "FL", zip: "", region: "Southeast", instagram: "https://www.hallewoodworking.com/", maturity: "Professional" },
  { name: "Solby Woodworking", address: "Not specific Minnesota", city: "Minnesota", state: "MN", zip: "", region: "Midwest", instagram: "", maturity: "Professional" },
  { name: "TKCWW Woodworking", address: "Not specific Tennessee", city: "Tennessee", state: "TN", zip: "", region: "Southeast", instagram: "", maturity: "Professional" },
  { name: "Iron Oak", address: "Not specific Richmond", city: "Richmond", state: "VA", zip: "", region: "Southeast", instagram: "", maturity: "Amateur" },
  { name: "Alabama Wood", address: "Not specific Birmingham", city: "Birmingham", state: "AL", zip: "", region: "Southeast", instagram: "", maturity: "Amateur" },
  { name: "Daniel Rick", address: "Not specific Richmond", city: "Richmond", state: "VA", zip: "", region: "Southeast", instagram: "", maturity: "Professional" },
  { name: "Changeley Woodworking", address: "Not specific Maine", city: "Maine", state: "ME", zip: "", region: "Northeast", instagram: "", maturity: "Professional" },
  { name: "Oak and Bean Coffee", address: "Not specific South Carolina", city: "South Carolina", state: "SC", zip: "", region: "Southeast", instagram: "", maturity: "Amateur" },
  { name: "Customs Woodworking", address: "Not specific South Carolina", city: "South Carolina", state: "SC", zip: "", region: "Southeast", instagram: "", maturity: "Professional" },
  { name: "Ironwood Woodworking", address: "Not specific Maryland", city: "Maryland", state: "MD", zip: "", region: "Southeast", instagram: "", maturity: "Professional" },
  { name: "Fern & Fiddle Wood Co", address: "Not specific North Carolina", city: "North Carolina", state: "NC", zip: "", region: "Southeast", instagram: "", maturity: "Amateur" },
  { name: "Smith Creek", address: "Not specific Baltimore", city: "Baltimore", state: "MD", zip: "", region: "Southeast", instagram: "", maturity: "Professional" },
  { name: "Appalachian Woodworks", address: "Not specific West Virginia", city: "West Virginia", state: "WV", zip: "", region: "Southeast", instagram: "", maturity: "Professional" },
  { name: "Mountain Design Co", address: "Not specific Tennessee", city: "Tennessee", state: "TN", zip: "", region: "Southeast", instagram: "", maturity: "Professional" },
  { name: "Robin Wood", address: "Not specific Alabama", city: "Alabama", state: "AL", zip: "", region: "Southeast", instagram: "", maturity: "Professional" },
  { name: "Construction Woodworking", address: "Not specific South Carolina", city: "South Carolina", state: "SC", zip: "", region: "Southeast", instagram: "", maturity: "Professional" },
  { name: "Georgia Designs", address: "Not specific Georgia", city: "Georgia", state: "GA", zip: "", region: "Southeast", instagram: "", maturity: "Amateur" },
  { name: "Georgia Art", address: "Not specific Georgia", city: "Georgia", state: "GA", zip: "", region: "Southeast", instagram: "", maturity: "Amateur" },
  { name: "Centric Wood", address: "Not specific Alabama", city: "Alabama", state: "AL", zip: "", region: "Southeast", instagram: "", maturity: "Amateur" },
  { name: "Carolina Reclaimed Wood", address: "Not specific North Carolina", city: "North Carolina", state: "NC", zip: "", region: "Southeast", instagram: "", maturity: "Professional" },
  { name: "Grove Wine", address: "122 Halibuts Ocean Spirit", city: "Ocean Spirit", state: "MS", zip: "39564", region: "Southeast", instagram: "grovewine", maturity: "Professional" },
  { name: "Appalachian Woodshop", address: "Not specific West Virginia", city: "West Virginia", state: "WV", zip: "", region: "Southeast", instagram: "", maturity: "Professional" },
  { name: "Woods by J", address: "Not specific Alabama", city: "Alabama", state: "AL", zip: "", region: "Southeast", instagram: "", maturity: "Professional" },
  { name: "Hunt & No", address: "Not specific Michigan", city: "Michigan", state: "MI", zip: "", region: "Midwest", instagram: "", maturity: "Professional" },
  { name: "Wayback", address: "Not specific Michigan", city: "Michigan", state: "MI", zip: "", region: "Midwest", instagram: "", maturity: "Professional" },
  { name: "Columbia J", address: "Not specific Columbia", city: "Columbia", state: "OH", zip: "", region: "Midwest", instagram: "", maturity: "Amateur" },
  { name: "Elbow", address: "Not specific Indiana", city: "Indiana", state: "IN", zip: "", region: "Midwest", instagram: "", maturity: "Amateur" },
  { name: "Chicago", address: "Not specific Chicago", city: "Chicago", state: "IL", zip: "", region: "Midwest", instagram: "", maturity: "Amateur" },
  { name: "Four Fields", address: "Not specific West St Paul", city: "West St Paul", state: "MN", zip: "", region: "Midwest", instagram: "", maturity: "Amateur" },
  { name: "White", address: "Not specific Woodworking", city: "Wisconsin", state: "WI", zip: "", region: "Midwest", instagram: "", maturity: "Amateur" },
  { name: "Twin Cities Woodworking", address: "Not specific Minnesota", city: "Minnesota", state: "MN", zip: "", region: "Midwest", instagram: "", maturity: "Professional" },
  { name: "Rustic Woodworking", address: "Not specific Milwaukee", city: "Milwaukee", state: "WI", zip: "", region: "Midwest", instagram: "", maturity: "Amateur" },
  { name: "The Woods", address: "Not specific Illinois", city: "Illinois", state: "IL", zip: "", region: "Midwest", instagram: "", maturity: "Amateur" },
  { name: "Chicago Custom", address: "Not specific Chicago", city: "Chicago", state: "IL", zip: "", region: "Midwest", instagram: "", maturity: "Professional" },
  { name: "235 Custom", address: "Not specific Pleasant Hill", city: "Pleasant Hill", state: "IA", zip: "", region: "Midwest", instagram: "", maturity: "Amateur" },
  { name: "Iron & Wood", address: "Not specific Iowa", city: "Iowa", state: "IA", zip: "", region: "Midwest", instagram: "", maturity: "Amateur" },
  { name: "Beyond Mel", address: "Not specific Indiana", city: "Indiana", state: "IN", zip: "", region: "Midwest", instagram: "", maturity: "Professional" },
  { name: "Fish Custom", address: "Not specific Kansas", city: "Kansas", state: "KS", zip: "", region: "Midwest", instagram: "", maturity: "Professional" },
  { name: "Havre Woodworks", address: "403 3rd Ave", city: "Havre", state: "MT", zip: "59501", region: "West Coast", instagram: "", maturity: "Amateur" },
  { name: "Bent Wood", address: "Not specific San Diego", city: "San Diego", state: "CA", zip: "", region: "West Coast", instagram: "", maturity: "Professional" },
  { name: "Differential", address: "Not specific Sacramento", city: "Sacramento", state: "CA", zip: "", region: "West Coast", instagram: "", maturity: "Amateur" },
  { name: "Offset Wood", address: "Not specific Visalia", city: "Visalia", state: "CA", zip: "", region: "West Coast", instagram: "", maturity: "Amateur" },
  { name: "Melbourne", address: "Not specific Portland", city: "Portland", state: "OR", zip: "", region: "West Coast", instagram: "", maturity: "Professional" },
  { name: "Irish Furniture", address: "Not specific Seattle", city: "Seattle", state: "WA", zip: "", region: "West Coast", instagram: "", maturity: "Professional" },
  { name: "Seattle Custom", address: "Not specific Seattle", city: "Seattle", state: "WA", zip: "", region: "West Coast", instagram: "", maturity: "Professional" },
  { name: "Steel Forest", address: "Not specific Santa Fe", city: "Santa Fe", state: "NM", zip: "", region: "Southwest", instagram: "", maturity: "Amateur" },
  { name: "Hampshire Hardwood", address: "Not specific", city: "Phoenix", state: "AZ", zip: "85119", region: "Southwest", instagram: "", maturity: "Amateur" },
  { name: "Heavy Wood 1101", address: "Centro Bend", city: "Centro Bend", state: "OR", zip: "97702", region: "West Coast", instagram: "", maturity: "Professional" },
  { name: "Crescent Peak", address: "Not specific Bend", city: "Bend", state: "OR", zip: "98103", region: "West Coast", instagram: "", maturity: "Amateur" },
  { name: "Bent Wood Industries", address: "Not specific Salem", city: "Salem", state: "OR", zip: "97301", region: "West Coast", instagram: "", maturity: "Professional" },
  { name: "Terra Steel", address: "64904 18th Bend", city: "Bend", state: "OR", zip: "97701", region: "West Coast", instagram: "", maturity: "Professional" },
  { name: "Carter Industrial", address: "4406 W College", city: "Spokane", state: "WA", zip: "99037", region: "West Coast", instagram: "", maturity: "Amateur" },
  { name: "Aberdeen Wood Co", address: "802 E 3rd", city: "Aberdeen", state: "WA", zip: "98520", region: "West Coast", instagram: "", maturity: "Professional" },
  { name: "Alamal Wood", address: "19192 SE Fiji Bend", city: "Bend", state: "OR", zip: "97702", region: "West Coast", instagram: "", maturity: "Professional" },
  { name: "Comgel", address: "114 NW 3rd", city: "Sublimity", state: "OR", zip: "97385", region: "West Coast", instagram: "", maturity: "Amateur" },
  { name: "Bend Custom", address: "521 NE Columbia", city: "Bend", state: "OR", zip: "97701", region: "West Coast", instagram: "", maturity: "Professional" },
  { name: "VW Design", address: "Not specific Driftwood", city: "Driftwood", state: "AK", zip: "", region: "Alaska/Hawaii", instagram: "", maturity: "Amateur" },
  { name: "Alaska Wood", address: "Not specific Juneau", city: "Juneau", state: "AK", zip: "", region: "Alaska/Hawaii", instagram: "", maturity: "Amateur" },
  { name: "Pacific Hardwood", address: "Not specific Anchorage", city: "Anchorage", state: "AK", zip: "", region: "Alaska/Hawaii", instagram: "", maturity: "Amateur" },
  { name: "Solstah'ta", address: "Not specific Honolulu", city: "Honolulu", state: "HI", zip: "", region: "Alaska/Hawaii", instagram: "", maturity: "Expert" },
  { name: "Honolulu Fine Woodworking", address: "Not specific Honolulu", city: "Honolulu", state: "HI", zip: "", region: "Alaska/Hawaii", instagram: "", maturity: "Professional" },
  { name: "The Koa Company", address: "Not specific Hawaii", city: "Hawaii", state: "HI", zip: "", region: "Alaska/Hawaii", instagram: "", maturity: "Expert" },
  { name: "Blue's Custom", address: "Not specific Oahu", city: "Oahu", state: "HI", zip: "", region: "Alaska/Hawaii", instagram: "", maturity: "Amateur" },
  { name: "Woods Hawaii", address: "Not specific Big Island", city: "Big Island", state: "HI", zip: "", region: "Alaska/Hawaii", instagram: "", maturity: "Amateur" },
  { name: "Atitania", address: "Not specific Big Island", city: "Big Island", state: "HI", zip: "", region: "Alaska/Hawaii", instagram: "", maturity: "Amateur" },
  { name: "Aloha Hardwood", address: "Not specific", city: "Hawaii", state: "HI", zip: "96761", region: "Alaska/Hawaii", instagram: "", maturity: "Professional" }
];

async function getCoordinates(city: string, state: string, zipCode?: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const location = zipCode ? `${zipCode}` : `${city}, ${state}`;
    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(location)}&key=${process.env.VITE_GOOGLE_MAPS_API_KEY}`
    );
    
    if (!response.ok) return null;
    
    const data = await response.json();
    if (data.results && data.results.length > 0) {
      const location = data.results[0].geometry.location;
      return { lat: location.lat, lng: location.lng };
    }
    return null;
  } catch (error) {
    console.error(`Geocoding failed for ${city}, ${state}:`, error);
    return null;
  }
}

function generateHourlyRate(maturity: string): number {
  const baseRates = {
    "Hobbyist": [25, 40],
    "Amateur": [35, 55],
    "Professional": [50, 85],
    "Expert": [75, 120]
  };
  
  const range = baseRates[maturity as keyof typeof baseRates] || [40, 70];
  return Math.floor(Math.random() * (range[1] - range[0] + 1)) + range[0];
}

function generateRating(maturity: string): number {
  const baseRatings = {
    "Hobbyist": [3.2, 4.1],
    "Amateur": [3.5, 4.3],
    "Professional": [4.0, 4.7],
    "Expert": [4.3, 4.9]
  };
  
  const range = baseRatings[maturity as keyof typeof baseRatings] || [3.8, 4.5];
  return Math.round((Math.random() * (range[1] - range[0]) + range[0]) * 10) / 10;
}

function generateReviewCount(maturity: string): number {
  const baseCounts = {
    "Hobbyist": [3, 15],
    "Amateur": [8, 25],
    "Professional": [15, 50],
    "Expert": [25, 75]
  };
  
  const range = baseCounts[maturity as keyof typeof baseCounts] || [10, 30];
  return Math.floor(Math.random() * (range[1] - range[0] + 1)) + range[0];
}

export async function seedComprehensiveBuilders() {
  console.log("🌱 Starting comprehensive builders seed...");
  
  // Clear existing builders (optional - remove if you want to keep existing data)
  // await db.delete(builders);
  
  let processed = 0;
  let skipped = 0;
  
  for (const builderData of comprehensiveBuilders) {
    try {
      // Check if builder already exists
      const existingBuilder = await db
        .select()
        .from(builders)
        .where(eq(builders.businessName, builderData.name))
        .limit(1);
      
      if (existingBuilder.length > 0) {
        console.log(`⏭️  Skipping existing builder: ${builderData.name}`);
        skipped++;
        continue;
      }
      
      // Get coordinates
      const coords = await getCoordinates(builderData.city, builderData.state, builderData.zip || undefined);
      
      if (!coords) {
        console.log(`⚠️  Could not geocode: ${builderData.city}, ${builderData.state}`);
      }
      
      // Create user entry first
      const userId = `builder_${processed + 200}`; // Offset to avoid conflicts
      
      await db.insert(users).values({
        id: userId as any,
        email: `${builderData.name.toLowerCase().replace(/[^a-z0-9]/g, '')}@example.com`,
        firstName: builderData.name.split(' ')[0],
        lastName: builderData.name.split(' ').slice(1).join(' ') || 'Woodworking',
        userType: "builder"
      }).onConflictDoNothing();
      
      // Generate realistic data
      const hourlyRate = generateHourlyRate(builderData.maturity);
      const rating = generateRating(builderData.maturity);
      const reviewCount = generateReviewCount(builderData.maturity);
      
      // Insert builder
      await db.insert(builders).values({
        userId: userId as any,
        businessName: builderData.name,
        bio: `Professional furniture maker specializing in custom woodwork and design. Located in ${builderData.city}, ${builderData.state}.`,
        specialties: ["Custom Furniture", "Woodworking", "Design"],
        location: `${builderData.city}, ${builderData.state}`,
        zipCode: builderData.zip || "",
        latitude: coords?.lat?.toString() || "0",
        longitude: coords?.lng?.toString() || "0",
        hourlyRate: hourlyRate.toString(),
        rating: rating.toString(),
        reviewCount: reviewCount,
        maturity: builderData.maturity,
        verified: builderData.maturity === "Expert" || builderData.maturity === "Professional",
        instagramUrl: builderData.instagram || null,
        status: "identified"
      });
      
      processed++;
      console.log(`✅ Added: ${builderData.name} in ${builderData.city}, ${builderData.state} (${builderData.maturity})`);
      
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100));
      
    } catch (error) {
      console.error(`❌ Error processing ${builderData.name}:`, error);
    }
  }
  
  console.log(`🎉 Seeding complete! Processed: ${processed}, Skipped: ${skipped}`);
  return { processed, skipped };
}

// Run the seeding function
seedComprehensiveBuilders()
  .then(() => {
    console.log("✅ Seeding completed successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  });