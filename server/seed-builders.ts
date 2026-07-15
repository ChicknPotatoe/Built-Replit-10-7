import { pool } from "./db";
import crypto from "crypto";

function genUserId(): string {
  return "builder_" + crypto.randomBytes(5).toString("hex");
}

function nullify(val: string | undefined): string | null {
  if (!val || val.trim() === "" || val === "Not found" || val === "Not provided" || val === "TBD") return null;
  return val.trim();
}

function deriveStatus(sourceStatus: string): { status: string; verified: boolean } {
  const s = (sourceStatus || "").trim();
  if (s === "Verified" || s === "Confirmed") return { status: "verified", verified: true };
  if (s === "Confirmed-Partial") return { status: "verified", verified: false };
  return { status: "identified", verified: false };
}

// ─── TABLE 1: Main Builders ───────────────────────────────────────────────────
const BUILDERS: Array<{
  name: string; street_address?: string; city: string; state: string; zip?: string;
  region: string; instagram?: string; facebook?: string; pinterest?: string; tiktok?: string;
  business_type: string; maturity: string; source_status: string; notes?: string;
}> = [
  { name: "Mark Jupiter", street_address: "191 Plymouth St", city: "Brooklyn", state: "NY", zip: "11201", region: "Northeast", instagram: "https://www.instagram.com/markjupiterdumbo/", facebook: "https://www.facebook.com/MARKJUPITERDUMBO", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "Verified", notes: "DUMBO showroom + workshop." },
  { name: "Vermont Woods Studios", street_address: "538 Huckle Hill Rd", city: "Vernon", state: "VT", zip: "05354", region: "Northeast", instagram: "https://www.instagram.com/vermontwoodsstudios/", facebook: "https://www.facebook.com/VermontWoodsStudios", business_type: "Retailer/Gallery", maturity: "Professional", source_status: "Verified", notes: "12 employees per BBB. Stonehurst showroom on 109 acres." },
  { name: "Hardwood Artisans", street_address: "21405 Business Ct", city: "Elkwood", state: "VA", zip: "22718", region: "Southeast", instagram: "https://www.instagram.com/hardwoodartisans/", facebook: "https://www.facebook.com/HardwoodArtisans/", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "Existing" },
  { name: "Woodcraft Furniture Co.", street_address: "1065 Reading Road Unit A", city: "Mason", state: "OH", zip: "45040", region: "Midwest", instagram: "https://instagram.com/woodcraftfurnitureonline", facebook: "https://www.facebook.com/woodcraftmason/", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "Existing" },
  { name: "Center of the World Woodshop", street_address: "4102 Hanover Rd P.O. Box 105", city: "New Troy", state: "MI", zip: "49119", region: "Midwest", facebook: "https://www.facebook.com/CenterOfTheWorldWood/", business_type: "Small Shop (2-9)", maturity: "Expert", source_status: "Existing" },
  { name: "Iron Timbers", street_address: "98 S Maple St", city: "Osgood", state: "IN", zip: "47037", region: "Midwest", instagram: "https://instagram.com/irontimbers", facebook: "https://facebook.com/itimbers", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Rob's Kentucky Woodshop", street_address: "732-C Lyndon Lane", city: "Louisville", state: "KY", zip: "40222", region: "Southeast", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Square Nail Chicago", street_address: "2535 W Armitage Ave", city: "Chicago", state: "IL", zip: "60647", region: "Midwest", instagram: "https://instagram.com/squarenailchicago", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Cannon Custom Woodworking", city: "Bethel", state: "OH", region: "Midwest", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Kase Custom", city: "Mesa", state: "AZ", zip: "85210", region: "Southwest", instagram: "https://www.instagram.com/kase_custom/", facebook: "https://www.facebook.com/kasecustom/", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "West Barnet Woodworks", city: "West Barnet", state: "VT", region: "Northeast", facebook: "https://www.facebook.com/westbarnetwoodworks/", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "BostonWood Furniture", city: "Boston", state: "MA", region: "Northeast", instagram: "https://www.instagram.com/bostonwoodfurniture/", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Rockledge Farm Woodworks", street_address: "58 Ascutney Basin Road", city: "Weathersfield", state: "VT", zip: "05062", region: "Northeast", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Cold River Furniture", city: "New Hampshire", state: "NH", region: "Northeast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Owain Harris Furniture", city: "New Hampshire", state: "NH", region: "Northeast", business_type: "Solo Builder", maturity: "Professional", source_status: "Verified", notes: "Also teaches Advanced Furniture Studio at Center for Furniture Craftsmanship." },
  { name: "New Hampshire Accents", city: "Hampton", state: "NH", region: "Northeast", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Cookeville Woodworking", city: "Corinth", state: "VT", region: "Northeast", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Designable Makes", city: "Connecticut", state: "CT", region: "Northeast", instagram: "https://www.instagram.com/designablemakes/", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Planeta Woodworking", city: "Durham", state: "CT", region: "Northeast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Cherry Brook Woodworks", city: "Connecticut", state: "CT", region: "Northeast", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Salisbury Artisans", city: "Northwest Connecticut", state: "CT", region: "Northeast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "The Factory Workers", city: "Collingswood", state: "NJ", region: "Northeast", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Wood Touch LLC", street_address: "12 Maple Ave Building D", city: "Pine Brook", state: "NJ", zip: "07058", region: "Northeast", instagram: "https://www.instagram.com/woodtouchus/", facebook: "https://www.facebook.com/Woodtouchus/", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Made By Muermanns", city: "New Jersey", state: "NJ", region: "Northeast", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Bicyclette Furniture", city: "Brunswick", state: "ME", zip: "04011", region: "Northeast", instagram: "https://www.instagram.com/_bicyclette", pinterest: "https://www.pinterest.com/bicyclettefurniture/", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Kevin Rodel Furniture", street_address: "14 Maine Street", city: "Brunswick", state: "ME", zip: "04011", region: "Northeast", business_type: "Solo Builder", maturity: "Professional", source_status: "Existing" },
  { name: "Nick Benton Woodworks", city: "Doylestown", state: "PA", zip: "18901", region: "Northeast", instagram: "https://www.instagram.com/wood_repurposed", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Tiny Woodshop", city: "Brooklyn", state: "NY", zip: "11201", region: "Northeast", instagram: "https://www.instagram.com/tiny_woodshop", business_type: "Solo Builder", maturity: "Professional", source_status: "Existing" },
  { name: "North Standard", city: "Philadelphia", state: "PA", zip: "19130", region: "Northeast", instagram: "https://www.instagram.com/northstandardphl", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Zack Deluca", city: "Philadelphia", state: "PA", zip: "19130", region: "Northeast", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Emmor Works", street_address: "1 Coleman Ct Unit E", city: "Vincentown", state: "NJ", zip: "08088", region: "Northeast", instagram: "https://www.instagram.com/EmmorWorks/", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Country Lane Furniture", street_address: "10 Nathan Lane", city: "Annville", state: "PA", zip: "17003", region: "Northeast", instagram: "https://www.instagram.com/countrylanefurniture/", facebook: "https://www.facebook.com/clfstore/", pinterest: "https://www.pinterest.com/clfstore/", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "Existing" },
  { name: "Bayne Custom Woodworking", city: "Mt. Juliet", state: "TN", region: "Southeast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Verified" },
  { name: "S&S Woodworking", city: "Nashville", state: "TN", region: "Southeast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Verified" },
  { name: "Built by Stevie", city: "East Nashville", state: "TN", region: "Southeast", instagram: "https://www.instagram.com/builtbystevie", business_type: "Solo Builder", maturity: "Professional", source_status: "Verified" },
  { name: "Cut Twice Woodworks", city: "Nashville", state: "TN", region: "Southeast", tiktok: "https://www.tiktok.com/@cuttwicewood", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "New", notes: "Strong TikTok/short-form presence." },
  { name: "Southern Maple Co.", city: "Nashville", state: "TN", region: "Southeast", instagram: "https://www.instagram.com/southernmapleco", business_type: "Solo Builder", maturity: "Amateur", source_status: "New", notes: "Owner Randy; furniture + cabinets." },
  { name: "Railyard Studios", city: "Nashville", state: "TN", region: "Southeast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "New", notes: "Reclaimed railroad steel + hardwood; artisan/craftsman furniture." },
  { name: "Tennessee Woodworks", city: "Nashville", state: "TN", region: "Southeast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "New", notes: "Farmhouse-style solid-oak tables; owner Eddie Zingleman is blind." },
  { name: "Holz Wood Shop", city: "Miami", state: "FL", region: "Southeast", instagram: "https://www.instagram.com/holzwoodshop/", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Sallie Plumley Studio", city: "Richmond", state: "VA", region: "Southeast", business_type: "Solo Builder", maturity: "Professional", source_status: "Existing" },
  { name: "Bully Woodworking", city: "Virginia", state: "VA", region: "Southeast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Iron Oak", city: "Richmond", state: "VA", region: "Southeast", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Alicia Dietz Studios", city: "Richmond", state: "VA", region: "Southeast", business_type: "Solo Builder", maturity: "Expert", source_status: "Existing" },
  { name: "Daniel Rickey Furniture", city: "Richmond", state: "VA", region: "Southeast", business_type: "Solo Builder", maturity: "Professional", source_status: "Existing" },
  { name: "Quality Woodworking", city: "Richmond", state: "VA", region: "Southeast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Charleston Furniture Maker", city: "Charleston", state: "SC", region: "Southeast", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Landrum Tables", city: "Charleston", state: "SC", region: "Southeast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Custom Woodcrafter", city: "South Carolina", state: "SC", region: "Southeast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Jaworski Woodworks", city: "Charleston", state: "SC", region: "Southeast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "McLaughlin Woodworks", city: "Baltimore", state: "MD", region: "Southeast", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Smith Custom Woodworks", city: "Baltimore", state: "MD", region: "Southeast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Anything Wood & Metal", city: "Baltimore", state: "MD", region: "Southeast", instagram: "https://www.instagram.com/anythingwoodandmetal/", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Alabama Sawyer", city: "Birmingham", state: "AL", region: "Southeast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Robin Wade Furniture", city: "Alabama", state: "AL", region: "Southeast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Cowbridge Furniture", city: "Charlotte", state: "NC", zip: "28203", region: "Southeast", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "Existing" },
  { name: "Georgia Artisan", city: "Georgia", state: "GA", region: "Southeast", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Custom By Marius", city: "Atlanta", state: "GA", region: "Southeast", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Woodbee Woodworks", city: "Atlanta", state: "GA", region: "Southeast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Skylar Morgan Furniture", city: "Atlanta", state: "GA", region: "Southeast", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "Existing" },
  { name: "Guice Wood Works", street_address: "122 Halstead Rd", city: "Ocean Springs", state: "MS", zip: "39564", region: "Southeast", instagram: "https://www.instagram.com/guicewoodworks", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Reclaimed Reserve", city: "Danville", state: "KY", region: "Southeast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Chamfer Woodworking", city: "Unknown", state: "US", region: "Unknown", business_type: "Solo Builder", maturity: "Amateur", source_status: "New-Resolved", notes: "Site: chamfer.us. Hobbyist-turned-seller." },
  { name: "Archer Furniture", city: "Chicago", state: "IL", region: "Midwest", instagram: "https://www.instagram.com/archerfurnitureco/", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "What WE Make", city: "Algonquin", state: "IL", region: "Midwest", instagram: "https://www.instagram.com/whatwemake", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "BARN XO", street_address: "800 US Hwy 45", city: "Mundelein", state: "IL", zip: "60060", region: "Midwest", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "Existing", notes: "Family business since 2013; 15,000 sq ft showroom." },
  { name: "Stine Woodworking", city: "Dow", state: "IL", region: "Midwest", facebook: "https://www.facebook.com/davidstinefurniture/", pinterest: "https://www.pinterest.com/davidstinefurniture/", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "Existing", notes: "Featured in Architectural Digest. 500-acre family land." },
  { name: "Hunt & Noyer Furniture", city: "Michigan", state: "MI", region: "Midwest", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Workshop Detroit", city: "Detroit", state: "MI", region: "Midwest", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing", notes: "CONFIRMED as a furniture MAKER (reclaimed wood), not an educational center." },
  { name: "Columbus Furniture Co.", city: "Columbus", state: "OH", region: "Midwest", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Edgework Creative", city: "Columbus", state: "OH", region: "Midwest", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Urban Timber", city: "Columbus", state: "OH", region: "Midwest", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Table Bar", city: "Cincinnati", state: "OH", zip: "45202", region: "Midwest", instagram: "https://www.instagram.com/tablebarco", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Four Fields Furniture", city: "West St Paul", state: "MN", region: "Midwest", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Willie Willette Works", city: "Minneapolis", state: "MN", region: "Midwest", instagram: "https://www.instagram.com/williewilletteworks/", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Wood From the Hood", city: "Minneapolis", state: "MN", region: "Midwest", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Sustar Woodworks", city: "Milwaukee", state: "WI", region: "Midwest", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "The Wood Cycle", city: "Oregon", state: "WI", region: "Midwest", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Aronson Woodworks", city: "Iowa", state: "IA", region: "Midwest", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "Existing" },
  { name: "515 Customized Woodworks", city: "Pleasant Hill", state: "IA", region: "Midwest", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Unruh Furniture", city: "Kansas City", state: "MO", region: "Midwest", instagram: "https://www.instagram.com/unruhfurniture/", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "Existing" },
  { name: "Beyond Makers", city: "Indiana", state: "IN", region: "Midwest", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "KDA Furniture", street_address: "7702 Bluffton Rd", city: "Fort Wayne", state: "IN", zip: "46809", region: "Midwest", instagram: "https://www.instagram.com/kda_furniture/", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "Existing", notes: "44 years in business; 15+ employees." },
  { name: "Lambright Comfort Chairs", street_address: "1150 S 700 W", city: "Topeka", state: "IN", zip: "46571", region: "Midwest", facebook: "https://www.facebook.com/profile.php?id=1204763936242486", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing", notes: "Amish-crafted RV furniture specialist." },
  { name: "Camber Woodworking", city: "Unknown", state: "US", region: "Unknown", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "New-Resolved", notes: "Active Danish/mid-century modern hardwood furniture maker. Region/address TBD." },
  { name: "Parkman Woodworks", city: "Los Angeles", state: "CA", region: "West Coast", instagram: "https://www.instagram.com/parkmanwoodworks/", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "Verified", notes: "100-year-old LA workshop; urban-salvage slabs." },
  { name: "Offerman Woodshop", city: "Los Angeles", state: "CA", region: "West Coast", instagram: "https://www.instagram.com/offermanwoodshop", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "Verified", notes: "490K IG followers. Collective led by Nick Offerman." },
  { name: "Kiwi Wood Shop", city: "San Diego", state: "CA", region: "West Coast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Eric Christopher Art", street_address: "5325 Gravenstein Hwy N", city: "Sebastopol", state: "CA", zip: "95472", region: "West Coast", instagram: "https://www.instagram.com/ericchristopherart/", facebook: "https://www.facebook.com/ericchristopherart/", pinterest: "https://www.pinterest.com/lumberstoreca/", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Neil Woodworking", city: "Boulder Creek", state: "CA", region: "West Coast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing", notes: "Combines traditional joinery with CNC precision." },
  { name: "AE Wood Products", street_address: "32765 Hilltop Blvd", city: "Running Springs", state: "CA", zip: "92382", region: "West Coast", instagram: "https://www.instagram.com/aewoodproducts/", facebook: "https://www.facebook.com/AEWoodProducts/", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing", notes: "On-site sawmill and kiln." },
  { name: "Funky Furniture", street_address: "5391 College Avenue", city: "Oakland", state: "CA", zip: "94618", region: "West Coast", instagram: "https://www.instagram.com/funkyfurnituresf/", facebook: "https://www.facebook.com/funkyfurnituresf/", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing", notes: "24+ years established; eco-friendly furniture." },
  { name: "Built for Keeps", city: "Seattle", state: "WA", region: "West Coast", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "Existing", notes: "FSC-certified materials; trade program for designers." },
  { name: "Milbourn Woodworks", city: "Portland", state: "OR", region: "West Coast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "16th Workshop", city: "Seattle", state: "WA", region: "West Coast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Hammer and Hand", street_address: "1020 SE Harrison Street", city: "Portland", state: "OR", zip: "97214", region: "West Coast", instagram: "https://www.instagram.com/hammerandhandbuilds", facebook: "https://www.facebook.com/HammerAndHand", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "Existing" },
  { name: "Hein's Wood Werk", street_address: "1110 Centennial Blvd", city: "Bend", state: "OR", zip: "97702", region: "West Coast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Crafthammer Designs", city: "Seattle", state: "WA", zip: "98104", region: "West Coast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "The Seamstress & Carpenter", city: "Seattle", state: "WA", zip: "98104", region: "West Coast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Terra-Steel", street_address: "63004 18th St Ste 101", city: "Bend", state: "OR", zip: "97701", region: "West Coast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Castellano Furniture", street_address: "220 N Columbia Blvd", city: "Portland", state: "OR", zip: "97217", region: "West Coast", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "Existing" },
  { name: "Elpis & Wood", city: "Seattle", state: "WA", zip: "98104", region: "West Coast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Akamai Woodworks", street_address: "1052 SE Paiute Way", city: "Bend", state: "OR", zip: "97702", region: "West Coast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "ecopdx", street_address: "2289 N Interstate Ave", city: "Portland", state: "OR", zip: "97227", region: "West Coast", instagram: "https://www.instagram.com/ecopdx", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Tirto Furniture", street_address: "1908 E Mercer St", city: "Seattle", state: "WA", zip: "98112", region: "West Coast", instagram: "https://www.instagram.com/tirtofurniture", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "Existing" },
  { name: "Wagner Furniture", street_address: "916 SW Higgins Ave", city: "Missoula", state: "MT", zip: "59803", region: "West Coast", instagram: "https://www.instagram.com/wagnersfurnitureanddesign/", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing", notes: "Family-owned, 70+ years in business." },
  { name: "Austin Joinery", street_address: "21419 Martin Ln Unit 290", city: "Pflugerville", state: "TX", zip: "78660", region: "Southwest", instagram: "https://www.instagram.com/austinjoinery", facebook: "https://www.facebook.com/austin.joinery", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "New", notes: "Owner Matt + small team; custom dining/game tables." },
  { name: "Gudde Co.", city: "Austin", state: "TX", region: "Southwest", instagram: "https://www.instagram.com/guddeco", facebook: "https://www.facebook.com/theguddeco", business_type: "Solo Builder", maturity: "Professional", source_status: "New", notes: "Solo maker Dane Gudde; heirloom custom furniture + musician road cases." },
  { name: "Petrified Design", street_address: "6601 Shirley Ave", city: "Austin", state: "TX", zip: "78752", region: "Southwest", instagram: "https://www.instagram.com/petrifieddesign", facebook: "https://www.facebook.com/PetrifiedDesign", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "New" },
  { name: "Michael Colca Custom Furniture", street_address: "711 Turtle Hill", city: "Driftwood", state: "TX", zip: "78619", region: "Southwest", business_type: "Solo Builder", maturity: "Professional", source_status: "New-Flag", notes: "Studio since 1978; Arts & Crafts style; featured in Architectural Digest/Texas Monthly." },
  { name: "Dallas County Woodworks", city: "Dallas", state: "TX", region: "Southwest", instagram: "https://www.instagram.com/dallas_county_woodworks", business_type: "Solo Builder", maturity: "Professional", source_status: "New", notes: "Solo maker Ben Pruette; heirloom tables, bookcases, credenzas." },
  { name: "The Wooden Road Home", city: "Austin", state: "TX", region: "Southwest", business_type: "Solo Builder", maturity: "Amateur", source_status: "New", notes: "Owner Zach Leick; live-edge, epoxy river tables, reclaimed wood." },
  { name: "Where Wood Meets Steel", street_address: "4903 Washington St", city: "Denver", state: "CO", zip: "80216", region: "Southwest", instagram: "https://www.instagram.com/wherewoodmeetssteel", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "New-Flag", notes: "Est. 2007. On-site sawmill, kilns, wood shop + metal fabrication." },
  { name: "House of Alpine", street_address: "4520 S Navajo St Ste H", city: "Englewood", state: "CO", zip: "80110", region: "Southwest", instagram: "https://www.instagram.com/houseofalpine", facebook: "https://www.facebook.com/houseofalpine", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "New", notes: "Est. 2016. Founder/lead Mike Rudd; solid-wood custom, by appointment." },
  { name: "Dust & Spark", city: "Longmont", state: "CO", region: "Southwest", instagram: "https://www.instagram.com/dustandspark", facebook: "https://www.facebook.com/dustandspark", pinterest: "https://www.pinterest.com/dustandspark", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "New", notes: "Est. 2018. Founder Scott Hensen; wood + steel furniture." },
  { name: "Ethos Furniture", street_address: "201 E Las Animas St Ste 107", city: "Colorado Springs", state: "CO", zip: "80903", region: "Southwest", instagram: "https://www.instagram.com/ethosfurniture", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "New-Flag", notes: "Est. 2020. Co-founders Ross Beard & Scott Garbe." },
  { name: "Blackwood Custom Furniture", city: "Denver", state: "CO", region: "Southwest", business_type: "Solo Builder", maturity: "Amateur", source_status: "New", notes: "Solo maker Kai; reclaimed-beam tables/benches." },
  { name: "Purpose and Pine", city: "Denver", state: "CO", region: "Southwest", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "New", notes: "Reclaimed/urban-salvage + steel; live-edge, beetle-kill pine." },
  { name: "Benham Design Concepts", city: "Colorado Springs", state: "CO", region: "Southwest", business_type: "Solo Builder", maturity: "Professional", source_status: "New", notes: "Solo maker Brian; wood/stone/glass/metal art furniture." },
  { name: "Ironwood Mills", city: "Phoenix", state: "AZ", region: "Southwest", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Baker Hesseldenz", city: "Tucson", state: "AZ", region: "Southwest", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "Existing", notes: "Luxury pricing $4K-$28K+; trade-only showrooms nationwide. Founded 2006." },
  { name: "Timberline Woodworks", street_address: "1040 Sandretto Dr Ste A", city: "Prescott", state: "AZ", zip: "86305", region: "Southwest", instagram: "https://www.instagram.com/timberlinewoodworksco/", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing", notes: "Custom cabinetry since 2002." },
  { name: "Boyd & Allister", street_address: "1200 Hickox St", city: "Santa Fe", state: "NM", zip: "87505", region: "Southwest", instagram: "https://www.instagram.com/boydandallister", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "Verified", notes: "Est. 2010 in a former tortilla factory. ~17K IG followers." },
  { name: "Scott Ernst Custom Woodworks", city: "Santa Fe", state: "NM", region: "Southwest", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Verified", notes: "Case goods, seating, breakfronts." },
  { name: "Wellbeloved Woodworks", street_address: "6 Amigo Ln", city: "Santa Fe", state: "NM", zip: "87508", region: "Southwest", business_type: "Solo Builder", maturity: "Amateur", source_status: "New", notes: "Solo maker Dylan Weller (3rd-gen); furniture, guitars, wooden caskets." },
  { name: "Andy Sanchez Furniture", street_address: "4 Archibeque Dr", city: "Algodones", state: "NM", zip: "87001", region: "Southwest", instagram: "https://www.instagram.com/andysanchezfurniture", facebook: "https://www.facebook.com/AndySanchezFurnitureArt", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "New", notes: "Family studio since ~1988; live-edge with inlaid stones/gems." },
  { name: "Mexico Lindo Santa Fe", city: "Santa Fe", state: "NM", region: "Southwest", instagram: "https://www.instagram.com/mexicolindosantafe", business_type: "Solo Builder", maturity: "Amateur", source_status: "New", notes: "Repurposed antique Mexican hardwoods; third-generation artisans." },
  { name: "Grain and Grange Furniture", street_address: "1312 S Agnew Avenue", city: "Oklahoma City", state: "OK", zip: "73108", region: "Southwest", instagram: "https://www.instagram.com/grainandgrangemarket/", facebook: "https://www.facebook.com/grainandgrange/", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Global Custom Furniture", city: "Unknown", state: "US", region: "Unknown", business_type: "Custom Furniture Business", maturity: "Professional", source_status: "Existing", notes: "Location unknown; commercial/restaurant hospitality focus." },
  { name: "NUMI Studio", city: "Unknown", state: "US", region: "Unknown", instagram: "https://www.instagram.com/numi__studio/", facebook: "https://www.facebook.com/numi.furniture/", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "SAR Studio", city: "Unknown", state: "US", region: "Unknown", business_type: "Solo Builder", maturity: "Amateur", source_status: "New-Resolved", notes: "Site: sar-studio.com. Confirm this is furniture before final inclusion." },
  { name: "Bath Built Custom Furniture", street_address: "120-2553 Montrose Ave", city: "Abbotsford", state: "BC", zip: "V2S3T4", region: "International", instagram: "https://www.instagram.com/bathbuiltfurniture/", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Alaska Woodcrafters", city: "Anchorage", state: "AK", zip: "99503", region: "Alaska/Hawaii", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "The Alaska Wood Shop", city: "Wasilla", state: "AK", region: "Alaska/Hawaii", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "VPW Designs", city: "Girdwood", state: "AK", region: "Alaska/Hawaii", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Alaska Log Furnishings", city: "Mat-Su Valley", state: "AK", region: "Alaska/Hawaii", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "True Alaska Furniture", city: "Alaska", state: "AK", region: "Alaska/Hawaii", business_type: "Solo Builder", maturity: "Hobbyist", source_status: "Existing" },
  { name: "Satoshi Yamauchi", city: "Honolulu", state: "HI", region: "Alaska/Hawaii", business_type: "Solo Builder", maturity: "Expert", source_status: "Existing" },
  { name: "Honolulu Furniture Company", city: "Honolulu", state: "HI", region: "Alaska/Hawaii", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Hawaiian Hardwood Furniture", city: "Waimanalo", state: "HI", zip: "96795", region: "Alaska/Hawaii", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Elon's Custom Furniture", city: "Oahu", state: "HI", region: "Alaska/Hawaii", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Hanai Works", city: "Haleiwa", state: "HI", region: "Alaska/Hawaii", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Ainakoa Wood Company", city: "Big Island", state: "HI", region: "Alaska/Hawaii", business_type: "Solo Builder", maturity: "Amateur", source_status: "Existing" },
  { name: "Rust & Root Furniture", city: "Waimanalo", state: "HI", zip: "96795", region: "Alaska/Hawaii", instagram: "https://www.instagram.com/rustandrootfurniture", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Existing" },
  { name: "Jess Crow (Crow Creek Designs)", city: "Alaska", state: "AK", region: "Alaska/Hawaii", business_type: "Solo Builder", maturity: "Professional", source_status: "New", notes: "THE BUILD with ETHAN podcast guest Ep. 004 — epoxy/resin + wood functional art." },
];

// ─── TABLE 2: THE BUILD with ETHAN builders (merged into builders, is_ethan_builder=true) ───
const ETHAN_BUILDERS: typeof BUILDERS = [
  { name: "Ethan Abramson (THE BUILD with ETHAN)", city: "New York", state: "NY", region: "Northeast", instagram: "https://www.instagram.com/thebuildwithethan", tiktok: "https://www.tiktok.com/@thebuildwithethan", business_type: "Influencer/Content Creator", maturity: "Expert", source_status: "Confirmed", notes: "Brand owner/host. Furniture maker since 2008. 71K IG followers." },
  { name: "Ramon Valdez (Ramon Valdez Fine Furniture)", city: "Farmington", state: "NM", region: "Southwest", instagram: "https://www.instagram.com/ramonartful", business_type: "Solo Builder", maturity: "Expert", source_status: "Confirmed", notes: "Podcast guest Ep. 022. Fine/heirloom furniture, marquetry." },
  { name: "Mike Coffey (Coffey Custom Builds)", street_address: "1062 First Right Rd", city: "El Dorado", state: "CA", zip: "95623", region: "West Coast", instagram: "https://www.instagram.com/coffeycustombuilds", tiktok: "https://www.tiktok.com/@coffeycustombuilds", business_type: "Custom Furniture Business", maturity: "Professional", source_status: "Confirmed", notes: "Podcast guest Ep. 021. 123K IG followers." },
  { name: "Nolan Thompson (Nolan Built)", city: "Newport News", state: "VA", region: "Southeast", instagram: "https://www.instagram.com/nolanbuilt", business_type: "Solo Builder", maturity: "Professional", source_status: "Confirmed", notes: "Podcast guest Ep. 049. High-end tables and conference tables." },
  { name: "Ronnie Fulton (Fulton Fine Woodworks)", street_address: "155 Cherry Hill Dr", city: "Georgetown", state: "KY", zip: "40324", region: "Southeast", instagram: "https://www.instagram.com/fultonfinewoodworks", facebook: "https://www.facebook.com/fultonfinewoodworks", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "Confirmed", notes: "Podcast guest Ep. 038. 118K IG followers." },
  { name: "Daniel Wellens (Country Tables & Furniture)", street_address: "14025 County Rd 43", city: "Cologne", state: "MN", region: "Midwest", instagram: "https://www.instagram.com/daniel.wellens", tiktok: "https://www.tiktok.com/@the_voice_of_woodworking", business_type: "Solo Builder", maturity: "Expert", source_status: "Confirmed", notes: "Podcast guest Ep. 035. HGTV personality. Country Tables business CLOSED — still active as individual maker." },
  { name: "Keith Johnson (KJ Sawdust)", city: "New Jersey", state: "NJ", region: "Northeast", instagram: "https://www.instagram.com/kjsawdust", business_type: "Solo Builder", maturity: "Expert", source_status: "Confirmed", notes: "IWF Lounge speaker. 290K IG followers. NJ furniture maker + content creator." },
  { name: "Sarah Listi (Tool Girl's Garage)", city: "Texas", state: "TX", region: "Southwest", instagram: "https://www.instagram.com/toolgirlsgarage", business_type: "Influencer/Content Creator", maturity: "Professional", source_status: "Confirmed-Partial", notes: "IWF Lounge speaker. Primarily tool-review content creator." },
  { name: "Char Miller-King (The Wooden Maven)", city: "Atlanta", state: "GA", region: "Southeast", instagram: "https://www.instagram.com/woodenmaven", business_type: "Influencer/Content Creator", maturity: "Professional", source_status: "Confirmed-Partial", notes: "IWF Lounge speaker. Primarily educator/content creator/makerspace teacher." },
  { name: "Huy Huynh (Alabama Woodworker)", city: "Huntsville", state: "AL", region: "Southeast", instagram: "https://www.instagram.com/alabamawoodworker", facebook: "https://www.facebook.com/AlabamaWoodworker/", business_type: "Solo Builder", maturity: "Amateur", source_status: "Confirmed-Partial", notes: "IWF Lounge speaker. Part-time hobbyist — full-time aerospace engineer." },
  { name: "Jonathan Katz-Moses (Katz Moses Tools)", city: "Santa Barbara", state: "CA", region: "West Coast", instagram: "https://www.instagram.com/jonathankatzmoses", business_type: "Retailer/Gallery", maturity: "Expert", source_status: "Confirmed", notes: "Podcast guest Ep. 036. Primarily a woodworking TOOL company + large YouTube channel." },
  { name: "Jomo Tariku (Jomo Furniture)", city: "Springfield", state: "VA", region: "Southeast", instagram: "https://www.instagram.com/jomofurniture", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "Confirmed", notes: "Podcast guest Ep. 026. Ethiopian-American designer; work in permanent collections of the Met, LACMA." },
  { name: "Martin Goebel (Goebel & Co. Furniture)", city: "St. Louis", state: "MO", region: "Midwest", instagram: "https://www.instagram.com/goebel_co_furniture", business_type: "Custom Furniture Business", maturity: "Expert", source_status: "Confirmed", notes: "Podcast guest Ep. 020. RISD MFA; apprenticed under James Krenov. 15,000 sq ft facility." },
  { name: "Stefan Rurak (Stefan Rurak Studio)", city: "Brooklyn", state: "NY", region: "Northeast", instagram: "https://www.instagram.com/stefanrurakstudio", business_type: "Solo Builder", maturity: "Expert", source_status: "Confirmed", notes: "Podcast guest Ep. 074. Sculptural furniture-as-art; repped by Todd Merrill Studio." },
  { name: "Paul Mencel (Philadelphia Table Company)", city: "Philadelphia", state: "PA", region: "Northeast", instagram: "https://www.instagram.com/philadelphiatablecompany", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Confirmed", notes: "Podcast guest Ep. 089 & 175. Founded 2014; ~6-9 employees, 8,000 sq ft." },
  { name: "Kwadwo Som-Pimpong (Crafted Glory)", city: "Clyde", state: "NC", region: "Southeast", instagram: "https://www.instagram.com/craftedglory", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Confirmed", notes: "Podcast guest Ep. 135. Sculptural heirloom luxury furniture blending Ghanaian artistry + Scandinavian design." },
  { name: "Candice Luter (Candice Luter Art + Interiors)", city: "Cedar Rapids", state: "IA", region: "Midwest", instagram: "https://www.instagram.com/candiceluter", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Confirmed", notes: "Podcast guest Ep. 163. FLAG: primarily fiber art/decor, not core furniture." },
  { name: "Vic Tesolin (Vic Tesolin Woodworks)", city: "Burlington", state: "ON", region: "International", instagram: "https://www.instagram.com/vic_tesolin_woodworks", business_type: "School/Training", maturity: "Expert", source_status: "Confirmed", notes: "Podcast guest Ep. 165. Hand-tool educator; author, Fine Woodworking contributor." },
  { name: "Austin Waldo (Austin School of Furniture)", street_address: "1600 W Stassney Ln", city: "Austin", state: "TX", region: "Southwest", instagram: "https://www.instagram.com/austinschooloffurniture", business_type: "School/Training", maturity: "Professional", source_status: "Confirmed", notes: "Podcast guest Ep. 137 & 154. Nonprofit furniture school + Waldo Furniture Co." },
  { name: "Richie Duncan (Kodama / Kodama Zomes)", city: "Portland", state: "OR", region: "West Coast", instagram: "https://www.instagram.com/kodamazomes", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Confirmed-Defunct", notes: "Podcast guest Ep. 142. DEFUNCT: ceased operations Sept 30 2025. Archive/portfolio only." },
  { name: "Dave Puncochar (Good Wood Nashville)", city: "Nashville", state: "TN", region: "Southeast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Confirmed", notes: "Podcast guest Ep. 012." },
  { name: "Jordan Rose (GoodWood Nola)", city: "New Orleans", state: "LA", region: "Southeast", business_type: "Small Shop (2-9)", maturity: "Professional", source_status: "Confirmed", notes: "Podcast guest Ep. 002." },
  { name: "Chris Salomone (Foureyes Furniture)", city: "Unknown", state: "US", region: "Unknown", business_type: "Influencer/Content Creator", maturity: "Professional", source_status: "Confirmed", notes: "Podcast guest Ep. 028. Content-creator-leaning." },
  { name: "Doc Wright (The Wright Edge)", city: "Unknown", state: "US", region: "Unknown", instagram: "https://www.instagram.com/thewrightedge", facebook: "https://www.facebook.com/The-Wright-Edge", business_type: "Custom Furniture Business", maturity: "Professional", source_status: "Confirmed", notes: "Podcast guest Ep. 003. Custom furniture + big slabs/urban wood." },
  { name: "Anne Briggs (Anne of All Trades)", city: "Nashville", state: "TN", region: "Southeast", instagram: "https://www.instagram.com/anneofalltrades", business_type: "Influencer/Content Creator", maturity: "Expert", source_status: "Not-Confirmed", notes: "333K IG followers. Retained pending further verification." },
  { name: "Scott Dow Art", street_address: "11543 Rt. 6", city: "Corry", state: "PA", zip: "16407", region: "Northeast", instagram: "https://www.instagram.com/the._.dow", business_type: "Solo Builder", maturity: "Professional", source_status: "Not-Confirmed", notes: "NOT CONFIRMED — no evidence of Ethan connection found." },
];

// ─── TABLE 3: Building Locations (schools & makerspaces) ─────────────────────
const BUILDING_LOCATIONS: Array<{
  name: string; street_address?: string; city: string; state: string; zip?: string;
  region: string; website?: string; instagram?: string; facebook?: string;
  pinterest?: string; tiktok?: string; location_type: string; programs?: string;
  business_type: string; notes: string; maturity: string;
}> = [
  { name: "Center for Furniture Craftsmanship", street_address: "25 Mill St", city: "Rockport", state: "ME", zip: "04856", region: "Northeast", website: "https://woodschool.org", instagram: "https://www.instagram.com/cfcwoodschool", facebook: "https://www.facebook.com/CenterforFurnitureCraftsmanship", location_type: "Nonprofit Furniture School", programs: "Nine-month Comprehensive; 12-week Furniture & 8-week Turning Intensives; 1-2 week Workshops; Fellowships", business_type: "School/Training", notes: "Founded by Peter Korn. Nonprofit, international school.", maturity: "Expert" },
  { name: "Sam Beauford Woodworking Institute", street_address: "1375 N Main St Bldg 41", city: "Adrian", state: "MI", zip: "49221", region: "Midwest", website: "https://sbwi.edu", facebook: "https://www.facebook.com/SamBeaufordWoodshop", location_type: "Woodworking College (ACCSC-accredited)", programs: "Full-time fine furniture & wood design; week-long Windsor chair, timber framing, carving, turning, cabinet making", business_type: "School/Training", notes: "501(c)(3) incorporated Apr 2017. On Adrian Center for the Arts campus.", maturity: "Expert" },
  { name: "North Bennet Street School", street_address: "150 North St", city: "Boston", state: "MA", zip: "02109", region: "Northeast", website: "https://nbss.edu", instagram: "https://www.instagram.com/northbennet", location_type: "Private Vocational/Trade School (est. 1881)", programs: "Two-year Cabinet & Furniture Making; Carpentry; Preservation Carpentry; community ed courses", business_type: "School/Training", notes: "Oldest trade school in the US. 64,000 sq ft facility.", maturity: "Expert" },
  { name: "The Krenov School", street_address: "440 Alger St", city: "Fort Bragg", state: "CA", zip: "95437", region: "West Coast", website: "https://thekrenovschool.org", instagram: "https://www.instagram.com/thekrenovschool", facebook: "https://www.facebook.com/thekrenovschool", location_type: "Public Community-College Fine Woodworking Program", programs: "Nine-month Fine Woodworking program; summer intensives", business_type: "School/Training", notes: "Founded 1981, formerly College of the Redwoods. Part of Mendocino College.", maturity: "Expert" },
  { name: "Marc Adams School of Woodworking", street_address: "5504 E 500 N", city: "Franklin", state: "IN", zip: "46131", region: "Midwest", website: "https://marcadams.com", facebook: "https://www.facebook.com/The.MASW", location_type: "Private Woodworking School (40000+ sq ft)", programs: "Week-long workshops across all disciplines; day classes; turning center", business_type: "School/Training", notes: "34+ years. Largest hands-on woodworking school in US.", maturity: "Expert" },
  { name: "Penland School of Craft", street_address: "67 Doras Trail", city: "Penland", state: "NC", zip: "28765", region: "Southeast", website: "https://penland.org", instagram: "https://www.instagram.com/penlandschool", facebook: "https://www.facebook.com/PenlandSchool", location_type: "Nonprofit Craft Education Center (est. 1929)", programs: "1-, 2-, and 8-week sessions in wood + 9 other media; 3-year residencies; Penland Gallery", business_type: "School/Training", notes: "400-acre campus, ~1,200 students/yr.", maturity: "Expert" },
  { name: "Charleston Woodworking School", street_address: "2338 Ashley River Road", city: "Charleston", state: "SC", region: "Southeast", website: "https://www.charlestonwoodworkingschool.com/", instagram: "https://www.instagram.com/charlestonwoodworkingschool", facebook: "https://www.facebook.com/CharlestonWoodworkingSchool/", location_type: "Woodworking School", programs: "9-month professional intensive (1100 hrs) — max 15 students", business_type: "School/Training", notes: "Licensed by SC Commission on Higher Education. Founded 2013.", maturity: "Expert" },
  { name: "Vermont Woodworking School", street_address: "148 Main Street", city: "Fairfax", state: "VT", zip: "05454", region: "Northeast", website: "https://www.vermontwoodworkingschool.com", instagram: "https://www.instagram.com/vt_woodworkingschool", location_type: "Woodworking School", programs: "Immersion Program (4-5 semesters) + workshops", business_type: "School/Training", notes: "6,000 sq ft historic barn facility. Founded 2007.", maturity: "Expert" },
  { name: "NextFab", street_address: "1800 N. American Street", city: "Philadelphia", state: "PA", region: "Northeast", website: "https://nextfab.com/", instagram: "https://www.instagram.com/nextfab_phl", location_type: "Makerspace", programs: "Woodworking + 3D printing + electronics + business incubation", business_type: "Makerspace", notes: "500+ members. 24/7 access. Founded 2009. South Philly location CLOSED July 2024 — North Philly location active.", maturity: "Expert" },
  { name: "Woodcraft (Atlanta)", street_address: "8560 Holcomb Bridge Rd Suite 115", city: "Alpharetta", state: "GA", zip: "30022", region: "Southeast", website: "https://www.woodcraft.com/pages/store/atlanta", location_type: "Retail + Classes", programs: "Woodworking classes beginner to advanced", business_type: "Retailer/Gallery", notes: "Part of 69+ location national chain.", maturity: "Professional" },
  { name: "Woodcraft (Boston-Woburn)", street_address: "185 New Boston Street", city: "Woburn", state: "MA", zip: "01801", region: "Northeast", website: "https://www.woodcraft.com/pages/store/woburn", location_type: "Retail + Classes", programs: "Woodworking classes beginner to advanced", business_type: "Retailer/Gallery", notes: "Part of national chain.", maturity: "Professional" },
  { name: "Woodcraft (Boston-Walpole)", street_address: "3 Walpole Park South", city: "Walpole", state: "MA", zip: "02081", region: "Northeast", website: "https://www.woodcraft.com/pages/store/walpole", location_type: "Retail + Classes", programs: "Woodworking classes beginner to advanced", business_type: "Retailer/Gallery", notes: "Part of national chain.", maturity: "Professional" },
  { name: "Woodcraft (Chicago Area)", street_address: "504 Ogden Ave", city: "Downers Grove", state: "IL", zip: "60517", region: "Midwest", website: "https://www.woodcraft.com", location_type: "Retail + Classes", programs: "Woodworking classes beginner to advanced", business_type: "Retailer/Gallery", notes: "Part of national chain.", maturity: "Professional" },
  { name: "Woodcraft (Denver)", street_address: "6770 S Peoria Street", city: "Centennial", state: "CO", zip: "80112", region: "Southwest", website: "https://www.woodcraft.com/pages/store/denver", location_type: "Retail + Classes", programs: "Woodworking classes beginner to advanced", business_type: "Retailer/Gallery", notes: "Part of national chain.", maturity: "Professional" },
  { name: "Woodcraft (Orlando)", street_address: "8155 South US Highway 17-92", city: "Casselberry", state: "FL", zip: "32730", region: "Southeast", website: "https://www.woodcraft.com/pages/store/orlando", location_type: "Retail + Classes", programs: "Woodworking classes beginner to advanced", business_type: "Retailer/Gallery", notes: "Part of national chain.", maturity: "Professional" },
  { name: "Woodcraft (Grand Rapids)", street_address: "2914 Broadmoor SE", city: "Grand Rapids", state: "MI", zip: "49512", region: "Midwest", website: "https://www.woodcraft.com/pages/store/grand-rapids", location_type: "Retail + Classes", programs: "Woodworking classes beginner to advanced", business_type: "Retailer/Gallery", notes: "Part of national chain.", maturity: "Professional" },
  { name: "Woodcraft (Indianapolis)", street_address: "7330 East 86th Street", city: "Indianapolis", state: "IN", zip: "46256", region: "Midwest", website: "https://www.woodcraft.com/pages/store/indianapolis", location_type: "Retail + Classes", programs: "Woodworking classes beginner to advanced", business_type: "Retailer/Gallery", notes: "Part of national chain.", maturity: "Professional" },
  { name: "Woodcraft (Louisville)", street_address: "1850 So. Hurstbourne Parkway Ste 148", city: "Louisville", state: "KY", zip: "40220", region: "Southeast", website: "https://www.woodcraft.com/pages/store/louisville", location_type: "Retail + Classes", programs: "Woodworking classes beginner to advanced", business_type: "Retailer/Gallery", notes: "Part of national chain.", maturity: "Professional" },
  { name: "Woodcraft (Lexington)", street_address: "3028 Blake James Drive", city: "Lexington", state: "KY", zip: "40509", region: "Southeast", website: "https://www.woodcraft.com/pages/store/lexington", location_type: "Retail + Classes", programs: "Woodworking classes beginner to advanced", business_type: "Retailer/Gallery", notes: "Part of national chain.", maturity: "Professional" },
  { name: "Woodcraft (Honolulu)", street_address: "1311 Kalani Street #101", city: "Honolulu", state: "HI", zip: "96817", region: "Alaska/Hawaii", website: "https://www.woodcraft.com/pages/store/honolulu", location_type: "Retail + Classes", programs: "Woodworking classes beginner to advanced", business_type: "Retailer/Gallery", notes: "Only Hawaii location.", maturity: "Professional" },
  { name: "Austin School of Furniture", street_address: "1600 W Stassney Ln", city: "Austin", state: "TX", region: "Southwest", instagram: "https://www.instagram.com/austinschooloffurniture", location_type: "Nonprofit Woodworking School (~5000 sq ft)", programs: "Furniture-making instruction; founder also runs Waldo Furniture Co. commission side-brand", business_type: "School/Training", notes: "Founder Austin Waldo is also THE BUILD with ETHAN podcast guest. Founder of Texas Woodworking Festival.", maturity: "Professional" },
];

export async function seedBuilders(): Promise<{
  builders_inserted: number; builders_updated: number;
  ethan_inserted: number; ethan_updated: number;
  locations_inserted: number; locations_updated: number;
}> {
  const client = await pool.connect();
  let builders_inserted = 0, builders_updated = 0;
  let ethan_inserted = 0, ethan_updated = 0;
  let locations_inserted = 0, locations_updated = 0;

  try {
    await client.query("BEGIN");

    // ── Insert/update main builders ──────────────────────────────────────────
    for (const b of BUILDERS) {
      const { status, verified } = deriveStatus(b.source_status);
      const location = b.city && b.state ? `${b.city}, ${b.state}` : b.city || "Unknown";
      const zip = nullify(b.zip) || "";

      const existing = await client.query(
        `SELECT id FROM builders WHERE business_name = $1 AND city = $2 AND state = $3`,
        [b.name, b.city, b.state]
      );

      if (existing.rows.length > 0) {
        await client.query(
          `UPDATE builders SET
            street_address=$1, business_address=$2, location=$3, zip_code=$4, region=$5,
            instagram_url=$6, facebook_url=$7, pinterest_url=$8, tiktok_url=$9,
            business_type=$10, maturity=$11, source_status=$12, admin_notes=$13,
            status=$14, verified=$15, is_ethan_builder=false,
            updated_at=NOW()
          WHERE business_name=$16 AND city=$17 AND state=$18`,
          [
            nullify(b.street_address), nullify(b.street_address), location, zip, b.region,
            nullify(b.instagram), nullify(b.facebook), nullify(b.pinterest), nullify(b.tiktok),
            b.business_type, b.maturity, b.source_status, nullify(b.notes),
            status, verified,
            b.name, b.city, b.state,
          ]
        );
        builders_updated++;
      } else {
        const uid = genUserId();
        await client.query(
          `INSERT INTO users (id, user_type) VALUES ($1, 'builder') ON CONFLICT (id) DO NOTHING`,
          [uid]
        );
        await client.query(
          `INSERT INTO builders
            (user_id, business_name, street_address, business_address, city, state, zip_code, region,
             location, instagram_url, facebook_url, pinterest_url, tiktok_url,
             business_type, maturity, source_status, admin_notes, status, verified,
             listed, is_active, is_disabled, is_ethan_builder, instagram_feed_enabled,
             created_at, updated_at)
          VALUES
            ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,
             false,true,false,false,false,NOW(),NOW())`,
          [
            uid, b.name, nullify(b.street_address), nullify(b.street_address),
            b.city, b.state, zip, b.region, location,
            nullify(b.instagram), nullify(b.facebook), nullify(b.pinterest), nullify(b.tiktok),
            b.business_type, b.maturity, b.source_status, nullify(b.notes), status, verified,
          ]
        );
        builders_inserted++;
      }
    }

    // ── Insert/update Ethan builders (is_ethan_builder=true) ─────────────────
    for (const b of ETHAN_BUILDERS) {
      const { status, verified } = deriveStatus(b.source_status);
      const location = b.city && b.state ? `${b.city}, ${b.state}` : b.city || "Unknown";
      const zip = nullify(b.zip) || "";

      const existing = await client.query(
        `SELECT id FROM builders WHERE business_name = $1 AND city = $2 AND state = $3`,
        [b.name, b.city, b.state]
      );

      if (existing.rows.length > 0) {
        await client.query(
          `UPDATE builders SET
            street_address=COALESCE($1, street_address), business_address=COALESCE($2, business_address),
            location=$3, zip_code=COALESCE(NULLIF($4,''), zip_code), region=$5,
            instagram_url=COALESCE($6, instagram_url), facebook_url=COALESCE($7, facebook_url),
            pinterest_url=COALESCE($8, pinterest_url), tiktok_url=COALESCE($9, tiktok_url),
            business_type=$10, maturity=$11, source_status=$12,
            admin_notes=CASE WHEN admin_notes IS NULL OR admin_notes = '' THEN $13
              ELSE admin_notes || '; ' || COALESCE($13,'') END,
            status=$14, verified=$15, is_ethan_builder=true, updated_at=NOW()
          WHERE business_name=$16 AND city=$17 AND state=$18`,
          [
            nullify(b.street_address), nullify(b.street_address), location, zip, b.region,
            nullify(b.instagram), nullify(b.facebook), nullify(b.pinterest), nullify(b.tiktok),
            b.business_type, b.maturity, b.source_status, nullify(b.notes),
            status, verified,
            b.name, b.city, b.state,
          ]
        );
        ethan_updated++;
      } else {
        const uid = genUserId();
        await client.query(
          `INSERT INTO users (id, user_type) VALUES ($1, 'builder') ON CONFLICT (id) DO NOTHING`,
          [uid]
        );
        await client.query(
          `INSERT INTO builders
            (user_id, business_name, street_address, business_address, city, state, zip_code, region,
             location, instagram_url, facebook_url, pinterest_url, tiktok_url,
             business_type, maturity, source_status, admin_notes, status, verified,
             listed, is_active, is_disabled, is_ethan_builder, instagram_feed_enabled,
             created_at, updated_at)
          VALUES
            ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,
             false,true,false,true,false,NOW(),NOW())`,
          [
            uid, b.name, nullify(b.street_address), nullify(b.street_address),
            b.city, b.state, zip, b.region, location,
            nullify(b.instagram), nullify(b.facebook), nullify(b.pinterest), nullify(b.tiktok),
            b.business_type, b.maturity, b.source_status, nullify(b.notes), status, verified,
          ]
        );
        ethan_inserted++;
      }
    }

    // ── Insert/update building locations ─────────────────────────────────────
    for (const loc of BUILDING_LOCATIONS) {
      const existing = await client.query(
        `SELECT id FROM building_locations WHERE name = $1 AND city = $2 AND state = $3`,
        [loc.name, loc.city, loc.state]
      );

      if (existing.rows.length > 0) {
        await client.query(
          `UPDATE building_locations SET
            street_address=$1, zip=$2, region=$3, website=$4,
            instagram=$5, facebook=$6, pinterest=$7, tiktok=$8,
            location_type=$9, programs=$10, business_type=$11, notes=$12, maturity=$13
          WHERE name=$14 AND city=$15 AND state=$16`,
          [
            nullify(loc.street_address), nullify(loc.zip), loc.region, nullify(loc.website),
            nullify(loc.instagram), nullify(loc.facebook), nullify(loc.pinterest), nullify(loc.tiktok),
            loc.location_type, nullify(loc.programs), loc.business_type, loc.notes, loc.maturity,
            loc.name, loc.city, loc.state,
          ]
        );
        locations_updated++;
      } else {
        await client.query(
          `INSERT INTO building_locations
            (name, street_address, city, state, zip, region, website,
             instagram, facebook, pinterest, tiktok, location_type, programs,
             business_type, notes, maturity)
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)`,
          [
            loc.name, nullify(loc.street_address), loc.city, loc.state, nullify(loc.zip),
            loc.region, nullify(loc.website), nullify(loc.instagram), nullify(loc.facebook),
            nullify(loc.pinterest), nullify(loc.tiktok),
            loc.location_type, nullify(loc.programs), loc.business_type, loc.notes, loc.maturity,
          ]
        );
        locations_inserted++;
      }
    }

    // Update geocodable flag on both tables
    await client.query(`
      UPDATE builders SET geocodable = (
        street_address IS NOT NULL AND street_address <> '' AND
        city IS NOT NULL AND city <> '' AND
        state IS NOT NULL AND state <> '' AND
        zip_code IS NOT NULL AND zip_code <> ''
      )
    `);
    await client.query(`
      UPDATE building_locations SET geocodable = (
        street_address IS NOT NULL AND street_address <> '' AND
        city IS NOT NULL AND city <> '' AND
        state IS NOT NULL AND state <> '' AND
        zip IS NOT NULL AND zip <> ''
      )
    `);

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }

  return { builders_inserted, builders_updated, ethan_inserted, ethan_updated, locations_inserted, locations_updated };
}
