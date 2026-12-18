// Seeds the available triggers and actions. Safe to run multiple times.
// Run: npm run seed   (from primary-backend, with DATABASE_URL set)
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const triggers = [
    { id: "webhook", name: "webhook", image: "https://cdn-icons-png.flaticon.com/512/919/919827.png" },
];

// ids must match the worker ("email", "solana"); names must match the frontend
const actions = [
    { id: "email", name: "email", image: "https://cdn-icons-png.flaticon.com/512/732/732200.png" },
    { id: "solana", name: "send solana", image: "https://cdn-icons-png.flaticon.com/512/6001/6001527.png" },
];

async function main() {
    for (const t of triggers) {
        await prisma.availableTrigger.upsert({ where: { id: t.id }, update: t, create: t });
    }
    for (const a of actions) {
        await prisma.availableAction.upsert({ where: { id: a.id }, update: a, create: a });
    }
    console.log("Seeded triggers and actions");
}

main()
    .catch(e => { console.error(e); process.exit(1); })
    .finally(() => prisma.$disconnect());
