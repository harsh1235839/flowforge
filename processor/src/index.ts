import { PrismaClient } from "@prisma/client";
import { createKafka, TOPIC_NAME } from "./kafka";

const client = new PrismaClient();
const kafka = createKafka("outbox-processor");
const POLL_INTERVAL_MS = Number(process.env.POLL_INTERVAL_MS) || 2000;

async function ensureTopic() {
    const admin = kafka.admin();
    await admin.connect();
    try {
        const topics = await admin.listTopics();
        if (!topics.includes(TOPIC_NAME)) {
            await admin.createTopics({ topics: [{ topic: TOPIC_NAME, numPartitions: 1 }] });
            console.log(`Created topic ${TOPIC_NAME}`);
        }
    } catch (e) {
        console.warn(`Could not verify/create topic ${TOPIC_NAME} (create it manually if needed):`, e);
    } finally {
        await admin.disconnect();
    }
}

async function main() {
    await ensureTopic();
    const producer = kafka.producer();
    await producer.connect();
    console.log("Processor started, polling outbox...");

    while (true) {
        try {
            const pendingRows = await client.zapRunOutbox.findMany({ take: 10 });

            if (pendingRows.length > 0) {
                await producer.send({
                    topic: TOPIC_NAME,
                    messages: pendingRows.map(r => ({
                        value: JSON.stringify({ zapRunId: r.zapRunId, stage: 0 }),
                    })),
                });

                await client.zapRunOutbox.deleteMany({
                    where: { id: { in: pendingRows.map(r => r.id) } },
                });
                console.log(`Published ${pendingRows.length} zap run(s)`);
            }
        } catch (e) {
            console.error("Processor loop error:", e);
        }
        await new Promise(r => setTimeout(r, POLL_INTERVAL_MS));
    }
}

main().catch(e => {
    console.error(e);
    process.exit(1);
});
