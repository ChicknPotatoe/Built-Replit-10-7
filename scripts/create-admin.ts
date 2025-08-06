import bcrypt from "bcrypt";
import { db } from "../server/db";
import { adminAccounts } from "@shared/schema";

async function createSuperAdmin() {
  const email = "admin@buildinbyfor.com";
  const password = "Admin123!"; // Change this to a secure password
  const name = "Super Admin";

  try {
    // Hash the password
    const passwordHash = await bcrypt.hash(password, 12);

    // Insert the super admin
    const [admin] = await db.insert(adminAccounts).values({
      email,
      passwordHash,
      name,
      role: "super_admin",
      isActive: true,
    }).returning();

    console.log("Super admin created successfully:");
    console.log(`Email: ${admin.email}`);
    console.log(`Password: ${password}`);
    console.log(`Role: ${admin.role}`);
    console.log("\nPlease change the password after first login!");

  } catch (error) {
    console.error("Error creating super admin:", error);
    process.exit(1);
  }
}

createSuperAdmin().then(() => {
  console.log("Admin creation completed.");
  process.exit(0);
}).catch(console.error);