import { db } from "./db";
import { builders, users } from "@shared/schema";
import { sql } from "drizzle-orm";

const builderData = [
  {
    businessName: "Woodcraft Furniture Co.",
    location: "Mason, OH",
    zipCode: "45040",
    maturity: "Expert",
    instagramUrl: "https://instagram.com/woodcraftfurnitureonline",
    region: "Midwest",
    foundedYear: 2015
  },
  {
    businessName: "Hardwood Artisans", 
    location: "Elkwood, VA",
    zipCode: "22718",
    maturity: "Expert",
    instagramUrl: "https://www.instagram.com/hardwoodartisans/",
    region: "Southeast",
    foundedYear: 2012
  },
  {
    businessName: "Center of the World Woodshop",
    location: "New Troy, MI", 
    zipCode: "49119",
    maturity: "Expert",
    region: "Midwest",
    foundedYear: 2008
  },
  {
    businessName: "Iron Timbers",
    location: "Osgood, IN",
    zipCode: "47037", 
    maturity: "Professional",
    instagramUrl: "https://instagram.com/irontimbers",
    region: "Midwest",
    foundedYear: 2018
  },
  {
    businessName: "Rob's Kentucky Woodshop",
    location: "Louisville, KY",
    zipCode: "40222",
    maturity: "Amateur",
    region: "Southeast",
    foundedYear: 2020
  },
  {
    businessName: "Square Nail Chicago",
    location: "Chicago, IL",
    zipCode: "60647",
    maturity: "Professional", 
    instagramUrl: "https://instagram.com/squarenailchicago",
    region: "Midwest",
    foundedYear: 2016
  },
  {
    businessName: "Cannon Custom Woodworking",
    location: "Bethel, OH",
    zipCode: "45106",
    maturity: "Amateur",
    region: "Midwest",
    foundedYear: 2019
  },
  {
    businessName: "Kase Custom",
    location: "Mesa, AZ",
    zipCode: "85210",
    maturity: "Professional",
    instagramUrl: "https://www.instagram.com/kase_custom/",
    region: "Southwest",
    foundedYear: 2017
  },
  {
    businessName: "West Barnet Woodworks",
    location: "West Barnet, VT", 
    zipCode: "05821",
    maturity: "Amateur",
    region: "Northeast",
    foundedYear: 2021
  },
  {
    businessName: "Mark Jupiter",
    location: "Brooklyn, NY",
    zipCode: "11201",
    maturity: "Professional",
    instagramUrl: "https://www.instagram.com/markjupiterdumbo/",
    region: "Northeast",
    foundedYear: 2014
  },
  {
    businessName: "BostonWood Furniture",
    location: "Boston, MA",
    zipCode: "02101",
    maturity: "Professional",
    instagramUrl: "https://www.instagram.com/bostonwoodfurniture/",
    region: "Northeast", 
    foundedYear: 2013
  },
  {
    businessName: "Rockledge Farm Woodworks",
    location: "Weathersfield, VT",
    zipCode: "05062",
    maturity: "Amateur",
    region: "Northeast",
    foundedYear: 2022
  },
  {
    businessName: "Cold River Furniture",
    location: "New Hampshire, NH",
    zipCode: "03301",
    maturity: "Professional",
    region: "Northeast",
    foundedYear: 2011
  },
  {
    businessName: "Owain Harris Furniture",
    location: "New Hampshire, NH", 
    zipCode: "03301",
    maturity: "Professional",
    region: "Northeast",
    foundedYear: 2009
  },
  {
    businessName: "New Hampshire Accents",
    location: "Hampton, NH",
    zipCode: "03842",
    maturity: "Amateur",
    region: "Northeast",
    foundedYear: 2020
  },
  {
    businessName: "Cookeville Woodworking",
    location: "Corinth, VT",
    zipCode: "05039",
    maturity: "Amateur", 
    region: "Northeast",
    foundedYear: 2021
  },
  {
    businessName: "Designable Makes",
    location: "Connecticut, CT",
    zipCode: "06101",
    maturity: "Professional",
    instagramUrl: "https://www.instagram.com/designablemakes/",
    region: "Northeast",
    foundedYear: 2018
  },
  {
    businessName: "Planeta Woodworking",
    location: "Durham, CT",
    zipCode: "06422",
    maturity: "Professional",
    region: "Northeast",
    foundedYear: 2016
  },
  {
    businessName: "Cherry Brook Woodworks",
    location: "Connecticut, CT",
    zipCode: "06101",
    maturity: "Amateur",
    region: "Northeast",
    foundedYear: 2019
  },
  {
    businessName: "Salisbury Artisans",
    location: "Northwest Connecticut, CT",
    zipCode: "06068",
    maturity: "Professional",
    region: "Northeast",
    foundedYear: 2010
  },
  {
    businessName: "The Factory Workers",
    location: "Collingswood, NJ",
    zipCode: "08108",
    maturity: "Amateur",
    region: "Northeast",
    foundedYear: 2020
  },
  {
    businessName: "Wood Touch LLC",
    location: "Pine Brook, NJ",
    zipCode: "07058",
    maturity: "Professional",
    instagramUrl: "https://www.instagram.com/woodtouchus/",
    region: "Northeast",
    foundedYear: 2015
  },
  {
    businessName: "Made By Muermanns",
    location: "New Jersey, NJ",
    zipCode: "07001",
    maturity: "Amateur",
    region: "Northeast",
    foundedYear: 2021
  },
  {
    businessName: "Bicyclette Furniture",
    location: "Brunswick, ME",
    zipCode: "04011",
    maturity: "Professional",
    instagramUrl: "https://www.instagram.com/_bicyclette/",
    region: "Northeast",
    foundedYear: 2017
  },
  {
    businessName: "Kevin Rodel Furniture",
    location: "Brunswick, ME",
    zipCode: "04011",
    maturity: "Professional",
    region: "Northeast",
    foundedYear: 2012
  },
  {
    businessName: "Nick Benton Woodworks",
    location: "Doylestown, PA",
    zipCode: "18901",
    maturity: "Amateur",
    instagramUrl: "https://www.instagram.com/wood_repurposed/",
    region: "Northeast",
    foundedYear: 2020
  },
  {
    businessName: "Tiny Woodshop",
    location: "Brooklyn, NY",
    zipCode: "11201",
    maturity: "Professional",
    instagramUrl: "https://www.instagram.com/tiny_woodshop/",
    region: "Northeast",
    foundedYear: 2016
  },
  {
    businessName: "North Standard",
    location: "Philadelphia, PA",
    zipCode: "19130",
    maturity: "Professional",
    instagramUrl: "https://www.instagram.com/northstandardphl/",
    region: "Northeast",
    foundedYear: 2018
  },
  {
    businessName: "Zack Deluca",
    location: "Philadelphia, PA",
    zipCode: "19130",
    maturity: "Amateur",
    region: "Northeast",
    foundedYear: 2021
  },
  {
    businessName: "Bayne Custom Woodworking",
    location: "Mt. Juliet, TN",
    zipCode: "37122",
    maturity: "Expert",
    region: "Southeast",
    foundedYear: 2008
  },
  {
    businessName: "S&S Woodworking",
    location: "Nashville, TN",
    zipCode: "37201",
    maturity: "Professional",
    region: "Southeast",
    foundedYear: 2014
  },
  {
    businessName: "Built by Stevie",
    location: "East Nashville, TN",
    zipCode: "37206",
    maturity: "Amateur",
    region: "Southeast",
    foundedYear: 2020
  },
  {
    businessName: "Holz Wood Shop",
    location: "Miami, FL",
    zipCode: "33101",
    maturity: "Professional",
    instagramUrl: "https://www.instagram.com/holzwoodshop/",
    region: "Southeast",
    foundedYear: 2016
  },
  {
    businessName: "Sallie Plumley Studio",
    location: "Richmond, VA",
    zipCode: "23219",
    maturity: "Professional",
    region: "Southeast",
    foundedYear: 2015
  },
  {
    businessName: "Bully Woodworking",
    location: "Virginia, VA",
    zipCode: "23219",
    maturity: "Professional",
    region: "Southeast",
    foundedYear: 2017
  },
  {
    businessName: "Iron Oak",
    location: "Richmond, VA",
    zipCode: "23219",
    maturity: "Amateur",
    region: "Southeast",
    foundedYear: 2019
  },
  {
    businessName: "Alicia Dietz Studios",
    location: "Richmond, VA",
    zipCode: "23219",
    maturity: "Expert",
    region: "Southeast",
    foundedYear: 2010
  },
  {
    businessName: "Daniel Rickey Furniture",
    location: "Richmond, VA",
    zipCode: "23219",
    maturity: "Professional",
    region: "Southeast",
    foundedYear: 2013
  },
  {
    businessName: "Charleston Furniture Maker",
    location: "Charleston, SC",
    zipCode: "29401",
    maturity: "Amateur",
    region: "Southeast",
    foundedYear: 2020
  },
  {
    businessName: "Landrum Tables",
    location: "Charleston, SC",
    zipCode: "29401",
    maturity: "Professional",
    region: "Southeast",
    foundedYear: 2016
  },
  {
    businessName: "Custom Woodcrafter",
    location: "South Carolina, SC",
    zipCode: "29201",
    maturity: "Professional",
    region: "Southeast",
    foundedYear: 2014
  },
  {
    businessName: "Jaworski Woodworks",
    location: "Charleston, SC",
    zipCode: "29401",
    maturity: "Professional",
    region: "Southeast",
    foundedYear: 2017
  },
  {
    businessName: "McLaughlin Woodworks",
    location: "Baltimore, MD",
    zipCode: "21201",
    maturity: "Amateur",
    region: "Southeast",
    foundedYear: 2021
  },
  {
    businessName: "Smith Custom Woodworks",
    location: "Baltimore, MD",
    zipCode: "21201",
    maturity: "Professional",
    region: "Southeast",
    foundedYear: 2015
  },
  {
    businessName: "Anything Wood & Metal",
    location: "Woodberry Baltimore, MD",
    zipCode: "21211",
    maturity: "Professional",
    instagramUrl: "https://www.instagram.com/anythingwoodandmetal/",
    region: "Southeast",
    foundedYear: 2018
  },
  {
    businessName: "Alabama Sawyer",
    location: "Birmingham, AL",
    zipCode: "35201",
    maturity: "Professional",
    region: "Southeast",
    foundedYear: 2016
  },
  {
    businessName: "Robin Wade Furniture",
    location: "Alabama, AL",
    zipCode: "35201",
    maturity: "Professional",
    region: "Southeast",
    foundedYear: 2012
  },
  {
    businessName: "Cowbridge Furniture",
    location: "Charlotte, NC",
    zipCode: "28203",
    maturity: "Expert",
    region: "Southeast",
    foundedYear: 2009
  },
  {
    businessName: "Georgia Artisan",
    location: "Georgia, GA",
    zipCode: "30301",
    maturity: "Amateur",
    region: "Southeast",
    foundedYear: 2020
  },
  {
    businessName: "Custom By Marius",
    location: "Atlanta, GA",
    zipCode: "30301",
    maturity: "Amateur",
    region: "Southeast",
    foundedYear: 2019
  },
  {
    businessName: "Woodbee Woodworks",
    location: "Atlanta, GA",
    zipCode: "30301",
    maturity: "Professional",
    region: "Southeast",
    foundedYear: 2017
  },
  {
    businessName: "Guice Wood Works",
    location: "Ocean Springs, MS",
    zipCode: "39564",
    maturity: "Professional",
    instagramUrl: "https://www.instagram.com/guicewoodworks/",
    region: "Southeast",
    foundedYear: 2016
  }
];

async function seedUpdatedBuilders() {
  try {
    console.log("Clearing existing builders...");
    await db.delete(builders);

    console.log("Seeding updated builders...");
    for (const builder of builderData) {
      // Create a unique user ID for each builder
      const userId = `builder_${Math.random().toString(36).substr(2, 9)}`;
      
      // First create or update the user account
      await db.insert(users).values({
        id: userId as any,
        email: `${builder.businessName.toLowerCase().replace(/[^a-z0-9]/g, '')}@builders.local`,
        firstName: builder.businessName.split(' ')[0],
        lastName: builder.businessName.split(' ').slice(1).join(' ') || 'Builder',
        profileImageUrl: null
      }).onConflictDoNothing();

      // Then create the builder profile
      await db.insert(builders).values({
        userId: userId as any,
        businessName: builder.businessName,
        bio: `Custom furniture maker specializing in handcrafted pieces. Founded in ${builder.foundedYear}.`,
        specialties: ["Custom Furniture", "Handcrafted Wood", "Artisan Work"],
        location: builder.location,
        zipCode: builder.zipCode,
        latitude: "0", // Will be updated with real coordinates
        longitude: "0",
        hourlyRate: Math.floor(Math.random() * 50 + 30).toString(),
        rating: (Math.random() * 2 + 3).toFixed(1), // Random rating between 3-5
        reviewCount: Math.floor(Math.random() * 50),
        maturity: builder.maturity,
        verified: false, // All start as unverified/unclaimed
        isActive: true,
        status: "identified", // All start as identified/unclaimed
        instagramUrl: builder.instagramUrl || null,
        foundedYear: builder.foundedYear
      });
    }

    console.log(`Successfully seeded ${builderData.length} builders`);
  } catch (error) {
    console.error("Error seeding builders:", error);
  }
}

// Run if called directly
seedUpdatedBuilders().then(() => process.exit(0));

export { seedUpdatedBuilders };