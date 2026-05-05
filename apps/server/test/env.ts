export function installTestEnvDefaults() {
    process.env.DATABASE_URL = process.env.TEST_DATABASE_URL ?? "postgres://test:test@localhost:5432/sme_suite_test";
    process.env.BETTER_AUTH_SECRET = "test-secret-must-be-at-least-32-chars";
    process.env.BETTER_AUTH_URL = "http://localhost:3000";
    process.env.STRIPE_SECRET_KEY = "sk_test_placeholder";
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_test_placeholder";
    process.env.STRIPE_PRO_PRICE_ID = "price_test_monthly";
    process.env.STRIPE_PRO_YEARLY_PRICE_ID = "price_test_yearly";
    process.env.CORS_ORIGIN = "http://localhost:3001";
    process.env.CLICKHOUSE_USER = "test";
    process.env.CLICKHOUSE_PASSWORD = "test";
    process.env.CLICKHOUSE_HOST = "http://localhost:18123";
    process.env.S3_BUCKET = "sme-suite-test";
    process.env.S3_REGION = "us-east-1";
    process.env.S3_ACCESS_KEY_ID = "test-access-key";
    process.env.S3_SECRET_ACCESS_KEY = "test-secret-key";
    process.env.PUBLIC_DOMAIN = "example.test";
    process.env.CUSTOM_DOMAIN_CNAME_TARGET = "sites.example.test";
    process.env.S3_ENDPOINT = "";
    process.env.S3_PUBLIC_URL = "";
}
