import { db } from "./db";
import { builders, users } from "@shared/schema";

// Create dummy users for builders
const builderUsers = [
  {
    id: "builder_1",
    email: "woodcraft@example.com",
    firstName: "Woodcraft",
    lastName: "Team",
    userType: "builder",
    profileImageUrl: "https://via.placeholder.com/150"
  },
  {
    id: "builder_2", 
    email: "hardwood@example.com",
    firstName: "Hardwood",
    lastName: "Artisans",
    userType: "builder",
    profileImageUrl: "https://via.placeholder.com/150"
  },
  {
    id: "builder_3",
    email: "centerworld@example.com", 
    firstName: "Center",
    lastName: "Team",
    userType: "builder",
    profileImageUrl: "https://via.placeholder.com/150"
  },
  {
    id: "builder_4",
    email: "irontimbers@example.com",
    firstName: "Iron",
    lastName: "Timbers",
    userType: "builder",
    profileImageUrl: "https://via.placeholder.com/150"
  },
  {
    id: "builder_5",
    email: "squarenail@example.com",
    firstName: "Square",
    lastName: "Nail",
    userType: "builder",
    profileImageUrl: "https://via.placeholder.com/150"
  },
  {
    id: "builder_6",
    email: "kase@example.com",
    firstName: "Kase",
    lastName: "Custom",
    userType: "builder",
    profileImageUrl: "https://via.placeholder.com/150"
  },
  {
    id: "builder_7",
    email: "markjupiter@example.com",
    firstName: "Mark",
    lastName: "Jupiter",
    userType: "builder",
    profileImageUrl: "https://via.placeholder.com/150"
  },
  {
    id: "builder_8",
    email: "bostonwood@example.com",
    firstName: "Boston",
    lastName: "Wood",
    userType: "builder",
    profileImageUrl: "https://via.placeholder.com/150"
  },
  {
    id: "builder_9",
    email: "holz@example.com",
    firstName: "Holz",
    lastName: "Team",
    userType: "builder",
    profileImageUrl: "https://via.placeholder.com/150"
  },
  {
    id: "builder_10",
    email: "archer@example.com",
    firstName: "Archer",
    lastName: "Furniture",
    userType: "builder",
    profileImageUrl: "https://via.placeholder.com/150"
  },
  {
    id: "builder_11",
    email: "willie@example.com",
    firstName: "Willie",
    lastName: "Willette",
    userType: "builder",
    profileImageUrl: "https://via.placeholder.com/150"
  },
  {
    id: "builder_12",
    email: "unruh@example.com",
    firstName: "Unruh",
    lastName: "Team",
    userType: "builder",
    profileImageUrl: "https://via.placeholder.com/150"
  },
  {
    id: "builder_13",
    email: "tablebar@example.com",
    firstName: "Table",
    lastName: "Bar",
    userType: "builder",
    profileImageUrl: "https://via.placeholder.com/150"
  },
  {
    id: "builder_14",
    email: "parkman@example.com",
    firstName: "Parkman",
    lastName: "Team",
    userType: "builder",
    profileImageUrl: "https://via.placeholder.com/150"
  },
  {
    id: "builder_15",
    email: "hammer@example.com",
    firstName: "Hammer",
    lastName: "Hand",
    userType: "builder",
    profileImageUrl: "https://via.placeholder.com/150"
  },
  {
    id: "builder_16",
    email: "hein@example.com",
    firstName: "Hein",
    lastName: "Team",
    userType: "builder",
    profileImageUrl: "https://via.placeholder.com/150"
  },
  {
    id: "builder_17",
    email: "tirto@example.com",
    firstName: "Tirto",
    lastName: "Team",
    userType: "builder",
    profileImageUrl: "https://via.placeholder.com/150"
  },
  {
    id: "builder_18",
    email: "ecopdx@example.com",
    firstName: "Eco",
    lastName: "PDX",
    userType: "builder",
    profileImageUrl: "https://via.placeholder.com/150"
  },
  {
    id: "builder_19",
    email: "castellano@example.com",
    firstName: "Castellano",
    lastName: "Team",
    userType: "builder",
    profileImageUrl: "https://via.placeholder.com/150"
  },
  {
    id: "builder_20",
    email: "akamai@example.com",
    firstName: "Akamai",
    lastName: "Team",
    userType: "builder",
    profileImageUrl: "https://via.placeholder.com/150"
  }
];

const buildersData = [
  // Validated High-Quality Businesses
  {
    userId: "builder_1",
    businessName: "Woodcraft Furniture Co.",
    bio: "Expert craftsmen specializing in custom furniture with high-quality woodwork.",
    specialties: ["Custom Furniture", "Woodworking", "Fine Carpentry"],
    location: "Mason, OH",
    zipCode: "45040",
    latitude: "39.3601",
    longitude: "-84.3097",
    hourlyRate: 75,
    rating: 4.8,
    reviewCount: 24,
    isActive: true
  },
  {
    userId: "builder_2",
    businessName: "Hardwood Artisans",
    bio: "Expert hardwood artisans creating beautiful custom furniture pieces.",
    specialties: ["Hardwood Furniture", "Custom Tables", "Cabinetry"],
    location: "Elkwood, VA",
    zipCode: "22718",
    latitude: "38.4004",
    longitude: "-77.7803",
    hourlyRate: 80,
    rating: 4.9,
    reviewCount: 32,
    isActive: true
  },
  {
    userId: "builder_3",
    businessName: "Center of the World Woodshop",
    bio: "Expert woodworkers creating unique custom pieces from the heart of Michigan.",
    specialties: ["Custom Woodwork", "Furniture Restoration", "Handcrafted Items"],
    location: "New Troy, MI",
    zipCode: "49119",
    latitude: "41.8378",
    longitude: "-86.5964",
    hourlyRate: 70,
    rating: 4.7,
    reviewCount: 28,
    isActive: true
  },
  {
    userId: "builder_4",
    businessName: "Iron Timbers",
    bio: "Professional craftsmen combining wood and metal for unique furniture pieces.",
    specialties: ["Wood & Metal Furniture", "Industrial Design", "Custom Tables"],
    location: "Osgood, IN",
    zipCode: "47037",
    latitude: "39.0564",
    longitude: "-85.1378",
    hourlyRate: 65,
    rating: 4.5,
    reviewCount: 19,
    isActive: true
  },
  {
    userId: "builder_5",
    businessName: "Square Nail Chicago",
    bio: "Professional urban furniture makers serving Chicago with modern designs.",
    specialties: ["Urban Furniture", "Modern Design", "Reclaimed Wood"],
    location: "Chicago, IL",
    zipCode: "60647",
    latitude: "41.8781",
    longitude: "-87.6298",
    hourlyRate: 68,
    rating: 4.6,
    reviewCount: 22,
    isActive: true
  },
  {
    userId: "builder_6",
    businessName: "Kase Custom",
    bio: "Professional custom furniture makers serving the Phoenix metro area.",
    specialties: ["Custom Design", "Southwest Style", "Outdoor Furniture"],
    location: "Mesa, AZ",
    zipCode: "85210",
    latitude: "33.4152",
    longitude: "-111.8315",
    hourlyRate: 62,
    rating: 4.4,
    reviewCount: 16,
    isActive: true
  },
  {
    userId: "builder_7",
    businessName: "Mark Jupiter",
    bio: "Professional furniture maker based in Brooklyn, specializing in custom pieces.",
    specialties: ["Custom Furniture", "Brooklyn Style", "Sustainable Materials"],
    location: "Brooklyn, NY",
    zipCode: "11201",
    latitude: "40.6892",
    longitude: "-73.9969",
    hourlyRate: 72,
    rating: 4.7,
    reviewCount: 25,
    isActive: true
  },
  {
    userId: "builder_8",
    businessName: "BostonWood Furniture",
    bio: "Professional furniture makers serving Boston with traditional craftsmanship.",
    specialties: ["Traditional Furniture", "New England Style", "Handcrafted Wood"],
    location: "Boston, MA",
    zipCode: "02101",
    latitude: "42.3601",
    longitude: "-71.0589",
    hourlyRate: 70,
    rating: 4.5,
    reviewCount: 20,
    isActive: true
  },
  {
    userId: "builder_9",
    businessName: "Holz Wood Shop",
    bio: "Professional woodworkers creating modern furniture pieces in Miami.",
    specialties: ["Modern Furniture", "Tropical Wood", "Contemporary Design"],
    location: "Miami, FL",
    zipCode: "33101",
    latitude: "25.7617",
    longitude: "-80.1918",
    hourlyRate: 65,
    rating: 4.6,
    reviewCount: 18,
    isActive: true
  },
  {
    userId: "builder_10",
    businessName: "Archer Furniture",
    bio: "Professional furniture makers specializing in contemporary designs.",
    specialties: ["Contemporary Furniture", "Clean Lines", "Quality Craftsmanship"],
    location: "Chicago, IL",
    zipCode: "60601",
    latitude: "41.8781",
    longitude: "-87.6298",
    hourlyRate: 68,
    rating: 4.7,
    reviewCount: 23,
    isActive: true
  },
  {
    userId: "builder_11",
    businessName: "Willie Willette Works",
    bio: "Professional artisan creating unique furniture pieces in Minneapolis.",
    specialties: ["Artisan Furniture", "Unique Designs", "Local Wood"],
    location: "Minneapolis, MN",
    zipCode: "55401",
    latitude: "44.9778",
    longitude: "-93.2650",
    hourlyRate: 72,
    rating: 4.8,
    reviewCount: 26,
    isActive: true
  },
  {
    userId: "builder_12",
    businessName: "Unruh Furniture",
    bio: "Expert furniture makers serving Kansas City with exceptional craftsmanship.",
    specialties: ["Custom Furniture", "Expert Craftsmanship", "Quality Materials"],
    location: "Kansas City, MO",
    zipCode: "64108",
    latitude: "39.0997",
    longitude: "-94.5786",
    hourlyRate: 78,
    rating: 4.9,
    reviewCount: 35,
    isActive: true
  },
  {
    userId: "builder_13",
    businessName: "Table Bar",
    bio: "Professional makers specializing in custom tables and bar furniture.",
    specialties: ["Tables & Bars", "Custom Dining", "Commercial Furniture"],
    location: "Cincinnati, OH",
    zipCode: "45202",
    latitude: "39.1031",
    longitude: "-84.5120",
    hourlyRate: 65,
    rating: 4.6,
    reviewCount: 21,
    isActive: true
  },
  {
    userId: "builder_14",
    businessName: "Parkman Woodworks",
    bio: "Expert woodworkers creating fine furniture pieces in Los Angeles.",
    specialties: ["Fine Woodworking", "Custom Cabinetry", "Luxury Furniture"],
    location: "Los Angeles, CA",
    zipCode: "90001",
    latitude: "34.0522",
    longitude: "-118.2437",
    hourlyRate: 85,
    rating: 4.9,
    reviewCount: 42,
    isActive: true
  },
  {
    userId: "builder_15",
    businessName: "Hammer and Hand",
    bio: "Expert builders specializing in sustainable furniture and building practices.",
    specialties: ["Sustainable Building", "Eco-Friendly Furniture", "Green Materials"],
    location: "Portland, OR",
    zipCode: "97214",
    latitude: "45.5152",
    longitude: "-122.6587",
    hourlyRate: 80,
    rating: 4.8,
    reviewCount: 38,
    isActive: true
  },
  {
    userId: "builder_16",
    businessName: "Hein's Wood Werk",
    bio: "Professional woodworkers creating custom pieces in beautiful Bend, Oregon.",
    specialties: ["Custom Woodwork", "Pacific Northwest Style", "Natural Materials"],
    location: "Bend, OR",
    zipCode: "97702",
    latitude: "44.0582",
    longitude: "-121.3153",
    hourlyRate: 70,
    rating: 4.5,
    reviewCount: 17,
    isActive: true
  },
  {
    userId: "builder_17",
    businessName: "Tirto Furniture",
    bio: "Expert furniture makers creating modern, innovative pieces in Seattle.",
    specialties: ["Modern Furniture", "Innovative Design", "Urban Living"],
    location: "Seattle, WA",
    zipCode: "98112",
    latitude: "47.6062",
    longitude: "-122.3321",
    hourlyRate: 82,
    rating: 4.8,
    reviewCount: 29,
    isActive: true
  },
  {
    userId: "builder_18",
    businessName: "ecopdx",
    bio: "Professional makers focused on sustainable, eco-friendly furniture solutions.",
    specialties: ["Eco-Friendly Furniture", "Sustainable Design", "Recycled Materials"],
    location: "Portland, OR",
    zipCode: "97227",
    latitude: "45.5539",
    longitude: "-122.6746",
    hourlyRate: 75,
    rating: 4.7,
    reviewCount: 24,
    isActive: true
  },
  {
    userId: "builder_19",
    businessName: "Castellano Furniture",
    bio: "Expert furniture makers with decades of experience in Portland.",
    specialties: ["Custom Furniture", "Traditional Methods", "Quality Craftsmanship"],
    location: "Portland, OR",
    zipCode: "97217",
    latitude: "45.5828",
    longitude: "-122.6859",
    hourlyRate: 85,
    rating: 4.9,
    reviewCount: 41,
    isActive: true
  },
  {
    userId: "builder_20",
    businessName: "Akamai Woodworks",
    bio: "Professional woodworkers known for precision and attention to detail.",
    specialties: ["Precision Woodworking", "Custom Cabinetry", "Detail-Oriented"],
    location: "Bend, OR",
    zipCode: "97702",
    latitude: "44.0582",
    longitude: "-121.3153",
    hourlyRate: 72,
    rating: 4.6,
    reviewCount: 19,
    isActive: true
  }
];
  {
    businessName: "Iron Timbers",
    ownerName: "Iron Timbers Team",
