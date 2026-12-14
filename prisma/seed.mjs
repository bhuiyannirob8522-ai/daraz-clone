// Idempotent seed: admin user + demo Bangladeshi products.
// Safe to re-run (upserts by email / slug). Separate from schema changes,
// per ECC skills/database-migrations.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const PRODUCTS = [
  ["walton-43-smart-tv", "Walton 43\" 4K Smart TV", "Electronics", 32990, 42990, 25, true],
  ["samsung-galaxy-a15", "Samsung Galaxy A15 (6GB/128GB)", "Electronics", 18999, 22999, 40, true],
  ["xiaomi-redmi-note-13", "Xiaomi Redmi Note 13 (8GB/256GB)", "Electronics", 21999, 26999, 35, true],
  ["oraimo-freepods-4", "Oraimo FreePods 4 Wireless Earbuds", "Electronics", 2290, 3490, 120, true],
  ["hp-pavilion-laptop", "HP Pavilion 15 Laptop (Ryzen 5, 16GB)", "Electronics", 68990, 78990, 12, false],
  ["aarong-panjabi", "Aarong Men's Cotton Panjabi", "Fashion", 2450, 3200, 80, true],
  ["ecstasy-tshirt", "Ecstasy Graphic T-Shirt", "Fashion", 890, 1450, 200, false],
  ["bata-sneakers", "Bata Power Running Sneakers", "Fashion", 2790, 3590, 60, true],
  ["jamdani-saree", "Handloom Jamdani Saree", "Fashion", 5450, 7200, 30, false],
  ["vision-rice-cooker", "Vision 1.8L Rice Cooker", "Home & Kitchen", 3290, 4200, 45, true],
  ["rfl-plastic-chair", "RFL Plastic Chair (Set of 4)", "Home & Kitchen", 1990, 2600, 70, false],
  ["singer-blender", "Singer 3-in-1 Blender 550W", "Home & Kitchen", 4150, 5200, 38, false],
  ["square-toothpaste-pack", "Square Toothpaste Family Pack (3 pcs)", "Groceries", 285, 360, 300, true],
  ["pran-mango-juice", "Pran Mango Juice 1L (Pack of 6)", "Groceries", 540, 660, 150, false],
  ["miniket-rice-25kg", "Miniket Rice 25kg Bag", "Groceries", 1850, 2050, 55, false],
  ["navana-bicycle", "Navana 26\" Mountain Bicycle", "Sports", 12490, 14990, 18, true],
  ["cosco-football", "Cosco Football Size 5", "Sports", 1150, 1600, 90, false],
  ["lotto-gym-bag", "Lotto Gym Duffel Bag", "Sports", 1450, 2100, 65, false],
  ["mamaearth-facewash", "Mamaearth Vitamin C Face Wash", "Beauty", 620, 850, 140, true],
  ["ponds-cream", "Pond's Bright Beauty Cream 50g", "Beauty", 340, 450, 220, false],
];

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@example.com";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "change-me-admin-password";
  const adminName = process.env.ADMIN_NAME ?? "Admin";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: "ADMIN", name: adminName },
    create: { email: adminEmail, name: adminName, passwordHash, role: "ADMIN" },
  });
  console.log(`Admin ready: ${admin.email} (role=${admin.role})`);

  for (const [slug, name, category, price, comparePrice, stock, isFlashSale] of PRODUCTS) {
    await prisma.product.upsert({
      where: { slug },
      update: {
        name,
        category,
        price,
        comparePrice,
        stock,
        isFlashSale,
        description: `${name} — genuine product with official warranty, delivered all over Bangladesh. Cash on Delivery available all over Bangladesh.`,
      },
      create: {
        slug,
        name,
        category,
        price,
        comparePrice,
        stock,
        isFlashSale,
        description: `${name} — genuine product with official warranty, delivered all over Bangladesh. Cash on Delivery available all over Bangladesh.`,
        imageUrl: `https://picsum.photos/seed/${slug}/600/600`,
        rating: 4.2 + (slug.length % 7) / 10,
        soldCount: 120 + slug.length * 37,
      },
    });
  }
  console.log(`Seeded ${PRODUCTS.length} products.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
