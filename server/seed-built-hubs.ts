import { db } from './db';
import { builtHubs } from '@shared/schema';

// Sample Built Hub locations across the US
const builtHubsData = [
  {
    name: "Built Hub San Francisco",
    location: "San Francisco, CA",
    zipCode: "94105",
    latitude: "37.7749",
    longitude: "-122.4194",
    serviceRadius: 75,
    capabilities: ["3d_printing", "cnc_cutting", "laser_cutting", "assembly"],
    materialTypes: ["pla", "abs", "wood", "plywood", "acrylic", "metal"],
    maxDimensions: { length: 48, width: 24, height: 12 },
    isActive: true,
  },
  {
    name: "Built Hub Los Angeles",
    location: "Los Angeles, CA", 
    zipCode: "90210",
    latitude: "34.0522",
    longitude: "-118.2437",
    serviceRadius: 80,
    capabilities: ["3d_printing", "cnc_cutting", "laser_cutting", "assembly"],
    materialTypes: ["pla", "abs", "petg", "wood", "plywood", "acrylic"],
    maxDimensions: { length: 60, width: 30, height: 18 },
    isActive: true,
  },
  {
    name: "Built Hub New York",
    location: "New York, NY",
    zipCode: "10001",
    latitude: "40.7128",
    longitude: "-74.0060",
    serviceRadius: 60,
    capabilities: ["3d_printing", "cnc_cutting", "laser_cutting", "assembly"],
    materialTypes: ["pla", "abs", "wood", "bamboo", "acrylic", "aluminum"],
    maxDimensions: { length: 36, width: 24, height: 10 },
    isActive: true,
  },
  {
    name: "Built Hub Chicago",
    location: "Chicago, IL",
    zipCode: "60601",
    latitude: "41.8781",
    longitude: "-87.6298",
    serviceRadius: 70,
    capabilities: ["3d_printing", "cnc_cutting", "assembly"],
    materialTypes: ["pla", "abs", "wood", "plywood", "acrylic"],
    maxDimensions: { length: 48, width: 24, height: 12 },
    isActive: true,
  },
  {
    name: "Built Hub Austin",
    location: "Austin, TX",
    zipCode: "78701",
    latitude: "30.2672",
    longitude: "-97.7431",
    serviceRadius: 85,
    capabilities: ["3d_printing", "cnc_cutting", "laser_cutting", "assembly"],
    materialTypes: ["pla", "abs", "petg", "wood", "acrylic", "metal"],
    maxDimensions: { length: 72, width: 36, height: 24 },
    isActive: true,
  },
  {
    name: "Built Hub Denver",
    location: "Denver, CO",
    zipCode: "80202",
    latitude: "39.7392",
    longitude: "-104.9903",
    serviceRadius: 90,
    capabilities: ["3d_printing", "cnc_cutting", "laser_cutting"],
    materialTypes: ["pla", "abs", "wood", "plywood", "acrylic"],
    maxDimensions: { length: 48, width: 24, height: 12 },
    isActive: true,
  },
  {
    name: "Built Hub Seattle",
    location: "Seattle, WA",
    zipCode: "98101",
    latitude: "47.6062",
    longitude: "-122.3321",
    serviceRadius: 75,
    capabilities: ["3d_printing", "cnc_cutting", "laser_cutting", "assembly"],
    materialTypes: ["pla", "abs", "wood", "bamboo", "acrylic"],
    maxDimensions: { length: 48, width: 24, height: 16 },
    isActive: true,
  },
  {
    name: "Built Hub Miami",
    location: "Miami, FL",
    zipCode: "33101",
    latitude: "25.7617",
    longitude: "-80.1918",
    serviceRadius: 65,
    capabilities: ["3d_printing", "laser_cutting", "assembly"],
    materialTypes: ["pla", "abs", "petg", "acrylic"],
    maxDimensions: { length: 36, width: 18, height: 12 },
    isActive: true,
  },
  {
    name: "Built Hub Boston",
    location: "Boston, MA",
    zipCode: "02101",
    latitude: "42.3601",
    longitude: "-71.0589",
    serviceRadius: 55,
    capabilities: ["3d_printing", "cnc_cutting", "assembly"],
    materialTypes: ["pla", "abs", "wood", "acrylic"],
    maxDimensions: { length: 40, width: 20, height: 10 },
    isActive: true,
  },
  {
    name: "Built Hub Atlanta",
    location: "Atlanta, GA",
    zipCode: "30301",
    latitude: "33.7490",
    longitude: "-84.3880",
    serviceRadius: 70,
    capabilities: ["3d_printing", "cnc_cutting", "laser_cutting", "assembly"],
    materialTypes: ["pla", "abs", "wood", "plywood", "acrylic"],
    maxDimensions: { length: 48, width: 24, height: 14 },
    isActive: true,
  }
];

export async function seedBuiltHubs() {
  try {
    console.log('Seeding Built Hubs...');
    
    // Insert all Built Hubs
    for (const hubData of builtHubsData) {
      await db.insert(builtHubs).values(hubData).onConflictDoNothing();
    }
    
    console.log(`Successfully seeded ${builtHubsData.length} Built Hubs`);
  } catch (error) {
    console.error('Error seeding Built Hubs:', error);
    throw error;
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedBuiltHubs()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}