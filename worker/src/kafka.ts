import { Kafka, KafkaConfig, SASLOptions } from "kafkajs";

// Env vars:
//   KAFKA_BROKER          comma-separated host:port list (default localhost:9092)
//   KAFKA_CA_CERT         CA certificate (PEM text) -> enables SSL
//   KAFKA_USERNAME / KAFKA_PASSWORD   SASL credentials (Aiven: enable SASL first)
//   KAFKA_SASL_MECHANISM  plain | scram-sha-256 | scram-sha-512 (default scram-sha-256)
//   KAFKA_ACCESS_CERT / KAFKA_ACCESS_KEY  client cert auth (alternative to SASL)
export const TOPIC_NAME = process.env.TOPIC_NAME || "zap-events";

const pem = (v?: string) => v?.replace(/\\n/g, "\n");

export function createKafka(clientId: string): Kafka {
    const config: KafkaConfig = {
        clientId,
        brokers: (process.env.KAFKA_BROKER || "localhost:9092").split(",").map(b => b.trim()),
    };

    const ca = pem(process.env.KAFKA_CA_CERT);
    if (ca) {
        config.ssl = {
            ca: [ca],
            cert: pem(process.env.KAFKA_ACCESS_CERT),
            key: pem(process.env.KAFKA_ACCESS_KEY),
        };
    }

    if (process.env.KAFKA_USERNAME && process.env.KAFKA_PASSWORD) {
        config.sasl = {
            mechanism: (process.env.KAFKA_SASL_MECHANISM || "scram-sha-256") as any,
            username: process.env.KAFKA_USERNAME,
            password: process.env.KAFKA_PASSWORD,
        } as SASLOptions;
    }

    return new Kafka(config);
}
