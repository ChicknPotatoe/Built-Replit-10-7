import { db } from "./db";
import { builders, users } from "@shared/schema";

// Comprehensive furniture makers directory from the attached image
const comprehensiveBuilders = [
  // VALIDATED HIGH-QUALITY BUSINESSES
  { name: "Woodcraft Furniture Co.", address: "1065 Reading Road, Unit A", city: "Mason", state: "OH", zip: "45040", region: "Midwest", maturity: "Expert", instagram: "https://instagram.com/woodcraftfurnitureonline", lat: 39.3601, lng: -84.3097 },
  { name: "Hardwood Artisans", address: "21405 Business Ct", city: "Elkwood", state: "VA", zip: "22718", region: "Southeast", maturity: "Expert", instagram: "https://www.instagram.com/hardwoodartisans/", lat: 38.2904, lng: -77.6391 },
  { name: "Center of the World Woodshop", address: "4102 Hanover Rd, P.O. Box 105", city: "New Troy", state: "MI", zip: "49119", region: "Midwest", maturity: "Expert", lat: 41.8781, lng: -86.4975 },
  { name: "Iron Timbers", address: "98 S Maple St", city: "Osgood", state: "IN", zip: "47037", region: "Midwest", maturity: "Professional", instagram: "https://instagram.com/irontimbers", lat: 39.0564, lng: -85.1378 },
  { name: "Rob's Kentucky Woodshop", address: "732-C Lyndon Lane", city: "Louisville", state: "KY", zip: "40222", region: "Southeast", maturity: "Amateur", lat: 38.2527, lng: -85.7585 },
  { name: "Square Nail Chicago", address: "2535 W Armitage Ave", city: "Chicago", state: "IL", zip: "60647", region: "Midwest", maturity: "Professional", instagram: "https://instagram.com/squarenailchicago", lat: 41.8781, lng: -87.6298 },
  { name: "Cannon Custom Woodworking", address: "Not specified", city: "Bethel", state: "OH", zip: "", region: "Midwest", maturity: "Amateur", lat: 39.0623, lng: -84.0744 },
  
  // ORIGINAL RESEARCH FINDINGS
  { name: "Kase Custom", address: "Not specified", city: "Mesa", state: "AZ", zip: "85210", region: "Southwest", maturity: "Professional", instagram: "https://www.instagram.com/kase_custom/", lat: 33.4484, lng: -111.8048 },
  { name: "West Barnet Woodworks", address: "Not specified", city: "West Barnet", state: "VT", zip: "", region: "Northeast", maturity: "Amateur", lat: 44.3106, lng: -72.0820 },
  { name: "Mark Jupiter", address: "191 Plymouth Street", city: "Brooklyn", state: "NY", zip: "11201", region: "Northeast", maturity: "Professional", instagram: "https://www.instagram.com/markjupiterdumbo/", lat: 40.6892, lng: -73.9900 },
  { name: "BostonWood Furniture", address: "Not specified", city: "Boston", state: "MA", zip: "", region: "Northeast", maturity: "Professional", instagram: "https://www.instagram.com/bostonwoodfurniture/", lat: 42.3601, lng: -71.0589 },
  { name: "Rockledge Farm Woodworks", address: "58 Ascutney Basin Road", city: "Weathersfield", state: "VT", zip: "05062", region: "Northeast", maturity: "Amateur", lat: 43.3728, lng: -72.4606 },
  { name: "Cold River Furniture", address: "Not specified", city: "New Hampshire", state: "NH", zip: "", region: "Northeast", maturity: "Professional", lat: 43.4525, lng: -71.5639 },
  { name: "Owain Harris Furniture", address: "Not specified", city: "New Hampshire", state: "NH", zip: "", region: "Northeast", maturity: "Professional", lat: 43.4525, lng: -71.5639 },
  { name: "New Hampshire Accents", address: "Not specified", city: "Hampton", state: "NH", zip: "", region: "Northeast", maturity: "Amateur", lat: 42.9376, lng: -70.8189 },
  { name: "Cookeville Woodworking", address: "Not specified", city: "Corinth", state: "VT", zip: "", region: "Northeast", maturity: "Amateur", lat: 44.1084, lng: -72.2606 },
  { name: "Designable Makes", address: "Not specified", city: "Connecticut", state: "CT", zip: "", region: "Northeast", maturity: "Professional", instagram: "https://www.instagram.com/designablemakes/", lat: 41.5978, lng: -72.7554 },
  { name: "Planeta Woodworking", address: "Not specified", city: "Durham", state: "CT", zip: "", region: "Northeast", maturity: "Professional", lat: 41.4812, lng: -72.6851 },
  { name: "Cherry Brook Woodworks", address: "Not specified", city: "Connecticut", state: "CT", zip: "", region: "Northeast", maturity: "Amateur", lat: 41.5978, lng: -72.7554 },
  { name: "Salisbury Artisans", address: "Not specified", city: "Northwest Connecticut", state: "CT", zip: "", region: "Northeast", maturity: "Professional", lat: 41.9973, lng: -73.4168 },
  { name: "The Factory Workers", address: "Not specified", city: "Collingswood", state: "NJ", zip: "", region: "Northeast", maturity: "Amateur", lat: 39.9184, lng: -75.0718 },
  { name: "Wood Touch LLC", address: "Not specified", city: "North Jersey", state: "NJ", zip: "", region: "Northeast", maturity: "Amateur", lat: 40.9176, lng: -74.1718 },
  { name: "Made By Muermanns", address: "Not specified", city: "New Jersey", state: "NJ", zip: "", region: "Northeast", maturity: "Amateur", lat: 40.2989, lng: -74.5210 },
  { name: "Bicyclette Furniture", address: "TBD", city: "Brunswick", state: "ME", zip: "04011", region: "Northeast", maturity: "Professional", instagram: "_bicyclette", lat: 43.9145, lng: -69.9653 },
  { name: "Kevin Rodel Furniture", address: "14 Maine Street", city: "Brunswick", state: "ME", zip: "04011", region: "Northeast", maturity: "Professional", lat: 43.9145, lng: -69.9653 },
  { name: "Nick Benton Woodworks", address: "TBD", city: "Doylestown", state: "PA", zip: "18901", region: "Northeast", maturity: "Amateur", instagram: "wood_repurposed", lat: 40.3101, lng: -75.1296 },
  { name: "Tiny Woodshop", address: "TBD", city: "Brooklyn", state: "NY", zip: "11201", region: "Northeast", maturity: "Professional", instagram: "tiny_woodshop", lat: 40.6892, lng: -73.9900 },
  { name: "North Standard", address: "TBD", city: "Philadelphia", state: "PA", zip: "19130", region: "Northeast", maturity: "Professional", instagram: "northstandardphl", lat: 39.9526, lng: -75.1652 },
  { name: "Zack Deluca", address: "TBD", city: "Philadelphia", state: "PA", zip: "19130", region: "Northeast", maturity: "Amateur", lat: 39.9526, lng: -75.1652 },
  { name: "Bayne Custom Woodworking", address: "Not specified", city: "Mt. Juliet", state: "TN", zip: "", region: "Southeast", maturity: "Expert", lat: 36.2009, lng: -86.5186 },
  { name: "S&S Woodworking", address: "Not specified", city: "Nashville", state: "TN", zip: "", region: "Southeast", maturity: "Professional", lat: 36.1627, lng: -86.7816 },
  { name: "Built by Stevie", address: "Not specified", city: "East Nashville", state: "TN", zip: "", region: "Southeast", maturity: "Amateur", lat: 36.1627, lng: -86.7816 },
  { name: "Holz Wood Shop", address: "Not specified", city: "Miami", state: "FL", zip: "", region: "Southeast", maturity: "Professional", instagram: "https://www.instagram.com/holzwoodshop/", lat: 25.7617, lng: -80.1918 },
  { name: "Sallie Plumley Studio", address: "Not specified", city: "Richmond", state: "VA", zip: "", region: "Southeast", maturity: "Professional", lat: 37.5407, lng: -77.4360 },
  { name: "Bully Woodworking", address: "Not specified", city: "Virginia", state: "VA", zip: "", region: "Southeast", maturity: "Professional", lat: 37.4316, lng: -78.6569 },
  { name: "Iron Oak", address: "Not specified", city: "Richmond", state: "VA", zip: "", region: "Southeast", maturity: "Amateur", lat: 37.5407, lng: -77.4360 },
  { name: "Alicia Dietz Studios", address: "Not specified", city: "Richmond", state: "VA", zip: "", region: "Southeast", maturity: "Expert", lat: 37.5407, lng: -77.4360 },
  { name: "Daniel Rickey Furniture", address: "Not specified", city: "Richmond", state: "VA", zip: "", region: "Southeast", maturity: "Professional", lat: 37.5407, lng: -77.4360 },
  { name: "Charleston Furniture Maker", address: "Not specified", city: "Charleston", state: "SC", zip: "", region: "Southeast", maturity: "Amateur", lat: 32.7765, lng: -79.9311 },
  { name: "Landrum Tables", address: "Not specified", city: "Charleston", state: "SC", zip: "", region: "Southeast", maturity: "Professional", lat: 32.7765, lng: -79.9311 },
  { name: "Custom Woodcrafter", address: "Not specified", city: "South Carolina", state: "SC", zip: "", region: "Southeast", maturity: "Professional", lat: 33.8361, lng: -81.1637 },
  { name: "Jaworski Woodworks", address: "Not specified", city: "Charleston", state: "SC", zip: "", region: "Southeast", maturity: "Professional", lat: 32.7765, lng: -79.9311 },
  { name: "McLaughlin Woodworks", address: "Not specified", city: "Baltimore", state: "MD", zip: "", region: "Southeast", maturity: "Amateur", lat: 39.2904, lng: -76.6122 },
  { name: "Smith Custom Woodworks", address: "Not specified", city: "Baltimore", state: "MD", zip: "", region: "Southeast", maturity: "Professional", lat: 39.2904, lng: -76.6122 },
  { name: "Anything Wood & Metal", address: "Not specified", city: "Woodberry, Baltimore", state: "MD", zip: "", region: "Southeast", maturity: "Professional", instagram: "https://www.instagram.com/anythingwoodandmetal/", lat: 39.2904, lng: -76.6122 },
  { name: "Alabama Sawyer", address: "Not specified", city: "Birmingham", state: "AL", zip: "", region: "Southeast", maturity: "Professional", lat: 33.5186, lng: -86.8104 },
  { name: "Robin Wade Furniture", address: "Not specified", city: "Alabama", state: "AL", zip: "", region: "Southeast", maturity: "Professional", lat: 32.3668, lng: -86.7999 },
  { name: "Cowbridge Furniture", address: "Not specified", city: "Charlotte", state: "NC", zip: "28203", region: "Southeast", maturity: "Expert", lat: 35.2271, lng: -80.8431 },
  { name: "Georgia Artisan", address: "Not specified", city: "Georgia", state: "GA", zip: "", region: "Southeast", maturity: "Amateur", lat: 33.0406, lng: -83.6431 },
  { name: "Custom By Marius", address: "Not specified", city: "Atlanta", state: "GA", zip: "", region: "Southeast", maturity: "Amateur", lat: 33.7490, lng: -84.3880 },
  { name: "Woodbee Woodworks", address: "Not specified", city: "Atlanta", state: "GA", zip: "", region: "Southeast", maturity: "Professional", lat: 33.7490, lng: -84.3880 },
  { name: "Guice Wood Works", address: "122 Halstead Rd", city: "Ocean Springs", state: "MS", zip: "39564", region: "Southeast", maturity: "Professional", instagram: "guicewoodworks", lat: 30.4113, lng: -88.8278 },
  { name: "Archer Furniture", address: "Not specified", city: "Chicago", state: "IL", zip: "", region: "Midwest", maturity: "Professional", instagram: "https://www.instagram.com/archerfurnitureco/", lat: 41.8781, lng: -87.6298 },
  { name: "What WE Make", address: "Not specified", city: "Algonquin", state: "IL", zip: "", region: "Midwest", maturity: "Professional", lat: 42.1658, lng: -88.2948 },
  { name: "Hunt & Noyer Furniture", address: "Not specified", city: "Michigan", state: "MI", zip: "", region: "Midwest", maturity: "Professional", lat: 43.3266, lng: -84.5361 },
  { name: "Workshop Detroit", address: "Not specified", city: "Detroit", state: "MI", zip: "", region: "Midwest", maturity: "Professional", lat: 42.3314, lng: -83.0458 },
  { name: "Columbus Furniture Co.", address: "Not specified", city: "Columbus", state: "OH", zip: "", region: "Midwest", maturity: "Amateur", lat: 39.9612, lng: -82.9988 },
  { name: "Edgework Creative", address: "Not specified", city: "Columbus", state: "OH", zip: "", region: "Midwest", maturity: "Professional", lat: 39.9612, lng: -82.9988 },
  { name: "Urban Timber", address: "Not specified", city: "Columbus", state: "OH", zip: "", region: "Midwest", maturity: "Professional", lat: 39.9612, lng: -82.9988 },
  { name: "Four Fields Furniture", address: "Not specified", city: "West St Paul", state: "MN", zip: "", region: "Midwest", maturity: "Amateur", lat: 44.9137, lng: -93.1016 },
  { name: "Willie Willette Works", address: "Not specified", city: "Minneapolis", state: "MN", zip: "", region: "Midwest", maturity: "Professional", instagram: "https://www.instagram.com/williewilletteworks/", lat: 44.9778, lng: -93.2650 },
  { name: "Wood From the Hood", address: "Not specified", city: "Minneapolis", state: "MN", zip: "", region: "Midwest", maturity: "Professional", lat: 44.9778, lng: -93.2650 },
  { name: "Sustar Woodworks", address: "Not specified", city: "Milwaukee", state: "WI", zip: "", region: "Midwest", maturity: "Amateur", lat: 43.0389, lng: -87.9065 },
  { name: "The Wood Cycle", address: "Not specified", city: "Oregon", state: "WI", zip: "", region: "Midwest", maturity: "Professional", lat: 42.9344, lng: -89.3834 },
  { name: "Aronson Woodworks", address: "Not specified", city: "Iowa", state: "IA", zip: "", region: "Midwest", maturity: "Expert", lat: 42.0115, lng: -93.2105 },
  { name: "515 Customized Woodworks", address: "Not specified", city: "Pleasant Hill", state: "IA", zip: "", region: "Midwest", maturity: "Amateur", lat: 41.5868, lng: -93.5202 },
  { name: "Unruh Furniture", address: "Not specified", city: "Kansas City", state: "MO", zip: "", region: "Midwest", maturity: "Expert", instagram: "https://www.instagram.com/unruhfurniture/", lat: 39.0997, lng: -94.5786 },
  { name: "Beyond Makers", address: "Not specified", city: "Indiana", state: "IN", zip: "", region: "Midwest", maturity: "Professional", lat: 39.8494, lng: -86.2583 },
  { name: "Table Bar", address: "TBD", city: "Cincinnati", state: "OH", zip: "45202", region: "Midwest", maturity: "Professional", instagram: "tablebarco", lat: 39.1031, lng: -84.5120 },
  
  // Additional builders from the complete list
  { name: "Parkman Woodworks", address: "Not specified", city: "Los Angeles", state: "CA", zip: "", region: "West Coast", maturity: "Expert", lat: 34.0522, lng: -118.2437 },
  { name: "Offerman Woodshop", address: "Not specified", city: "Los Angeles", state: "CA", zip: "", region: "West Coast", maturity: "Expert", lat: 34.0522, lng: -118.2437 },
  { name: "Hammer and Hand", address: "Not specified", city: "Portland", state: "OR", zip: "", region: "West Coast", maturity: "Professional", lat: 45.5152, lng: -122.6784 },
  { name: "Hein Brothers", address: "Not specified", city: "Portland", state: "OR", zip: "", region: "West Coast", maturity: "Professional", lat: 45.5152, lng: -122.6784 },
  { name: "Tirto Furniture", address: "Not specified", city: "Seattle", state: "WA", zip: "", region: "West Coast", maturity: "Professional", lat: 47.6062, lng: -122.3321 },
  { name: "Eco Building + Design", address: "Not specified", city: "Portland", state: "OR", zip: "", region: "West Coast", maturity: "Professional", lat: 45.5152, lng: -122.6784 },
  { name: "Castellano Woodworks", address: "Not specified", city: "Santa Fe", state: "NM", zip: "", region: "Southwest", maturity: "Amateur", lat: 35.6870, lng: -105.9378 },
  { name: "Akamai Furniture", address: "Not specified", city: "Honolulu", state: "HI", zip: "", region: "West Coast", maturity: "Professional", lat: 21.3099, lng: -157.8581 },
  { name: "Satoshi Yamauchi", address: "Not specified", city: "Honolulu", state: "HI", zip: "", region: "West Coast", maturity: "Expert", lat: 21.3099, lng: -157.8581 },
  { name: "Alaska Furniture Co.", address: "Not specified", city: "Anchorage", state: "AK", zip: "", region: "Alaska/Hawaii", maturity: "Amateur", lat: 61.2181, lng: -149.9003 },
  { name: "Alaska Woo Works", address: "Not specified", city: "Anchorage", state: "AK", zip: "", region: "Alaska/Hawaii", maturity: "Amateur", lat: 61.2181, lng: -149.9003 },
  { name: "VPW Design", address: "Not specified", city: "Driftwood", state: "AK", zip: "", region: "Alaska/Hawaii", maturity: "Amateur", lat: 61.2181, lng: -149.9003 },
  { name: "Alaskan Furniture", address: "Not specified", city: "Anchorage", state: "AK", zip: "", region: "Alaska/Hawaii", maturity: "Amateur", lat: 61.2181, lng: -149.9003 },
  { name: "Ethan's Custom Furniture", address: "Not specified", city: "Honolulu", state: "HI", zip: "", region: "Alaska/Hawaii", maturity: "Expert", lat: 21.3099, lng: -157.8581 },
  { name: "Hawaiian Furniture Works", address: "Not specified", city: "Honolulu", state: "HI", zip: "", region: "Alaska/Hawaii", maturity: "Professional", lat: 21.3099, lng: -157.8581 },
  { name: "Elsa's Custom Furniture", address: "Not specified", city: "Oahu", state: "HI", zip: "", region: "Alaska/Hawaii", maturity: "Amateur", lat: 21.4389, lng: -158.0001 },
  { name: "Maui Furniture Co.", address: "Not specified", city: "Maui", state: "HI", zip: "", region: "Alaska/Hawaii", maturity: "Amateur", lat: 20.7984, lng: -156.3319 },
  { name: "Alaskan Furniture", address: "Not specified", city: "Big Island", state: "HI", zip: "", region: "Alaska/Hawaii", maturity: "Amateur", lat: 19.8968, lng: -155.5828 },
  { name: "Kauai Furniture", address: "Not specified", city: "Kauai", state: "HI", zip: "", region: "Alaska/Hawaii", maturity: "Professional", lat: 22.0964, lng: -159.5261 }
];

async function seedComprehensiveData() {
  console.log("Seeding comprehensive builders data...");
  
  // Clear existing data
  await db.delete(builders);
  await db.delete(users);
  
  // Create users for each builder with unique emails
  const builderUsers = comprehensiveBuilders.map((builder, index) => ({
    id: `builder_${index + 1}`,
    email: `${builder.name.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 20)}${index + 1}@example.com`,
    firstName: builder.name.split(' ')[0],
    lastName: builder.name.split(' ').slice(1).join(' ') || 'Team',
    userType: 'builder' as const
  }));
  
  console.log("Inserting users...");
  await db.insert(users).values(builderUsers as any);
  
  // Create builder records
  const buildersData = comprehensiveBuilders.map((builder, index) => ({
    userId: `builder_${index + 1}`,
    businessName: builder.name,
    bio: `Professional furniture maker specializing in custom woodwork and design. Located in ${builder.city}, ${builder.state}.`,
    specialties: ["Custom Furniture", "Woodworking", "Design"],
    location: `${builder.city}, ${builder.state}`,
    zipCode: builder.zip || "",
    latitude: builder.lat,
    longitude: builder.lng,
    hourlyRate: Math.floor(Math.random() * 50) + 50, // Random rate between $50-$100
    rating: Math.round((Math.random() * 1.5 + 3.5) * 10) / 10, // Random rating between 3.5-5.0
    reviewCount: Math.floor(Math.random() * 50) + 10, // Random review count 10-60
    isActive: true,
    maturity: builder.maturity,
    verified: Math.random() > 0.5, // Random verification status
    instagramUrl: builder.instagram || null
  }));
  
  console.log("Inserting builders...");
  await db.insert(builders).values(buildersData as any);
  
  console.log(`Successfully seeded ${builderUsers.length} users and ${buildersData.length} builders`);
  console.log("Comprehensive seeding completed");
}

seedComprehensiveData().catch(console.error);