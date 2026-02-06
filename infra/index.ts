import * as pulumi from "@pulumi/pulumi";
import * as hcloud from "@pulumi/hcloud";
import * as fs from "fs";
import * as path from "path";

const config = new pulumi.Config();
const environment = pulumi.getStack(); // "prod"

// Configuration with defaults
const serverType = config.get("serverType") || "cax11";
const location = config.get("location") || "fsn1";
const domain = config.get("domain") || "jrth.dev";
const corsOrigin = config.get("corsOrigin") || `https://${domain}`;
const githubUsername = config.require("githubUsername");
const githubToken = config.requireSecret("githubToken");
const cloudflareCert = config.requireSecret("cloudflareCert");
const cloudflareKey = config.requireSecret("cloudflareKey");

// SSH Key for server access
const sshKey = new hcloud.SshKey("sme-suite-ssh-key", {
    publicKey: config.require("sshPublicKey"),
});

// Firewall to allow SSH, HTTP, and HTTPS
const firewall = new hcloud.Firewall("sme-suite-firewall", {
    rules: [
        {
            direction: "in",
            protocol: "tcp",
            port: "22",
            sourceIps: ["0.0.0.0/0", "::/0"],
            description: "SSH",
        },
        {
            direction: "in",
            protocol: "tcp",
            port: "80",
            sourceIps: ["0.0.0.0/0", "::/0"],
            description: "HTTP",
        },
        {
            direction: "in",
            protocol: "tcp",
            port: "443",
            sourceIps: ["0.0.0.0/0", "::/0"],
            description: "HTTPS",
        },
    ],
});

// Read cloud-init template and substitute variables
const cloudInitTemplate = fs.readFileSync(
    path.join(__dirname, "cloud-init.yaml"),
    "utf-8"
);

const cloudInit = pulumi.all([githubUsername, githubToken, cloudflareCert, cloudflareKey]).apply(
    ([username, token, cert, key]) =>
        cloudInitTemplate
            .replace(/\${DOMAIN}/g, domain)
            .replace(/\${CORS_ORIGIN}/g, corsOrigin)
            .replace(/\${ENVIRONMENT}/g, environment)
            .replace(/\${GITHUB_USERNAME}/g, username)
            .replace(/\${GITHUB_TOKEN}/g, token)
            .replace(/\${CLOUDFLARE_CERT}/g, cert)
            .replace(/\${CLOUDFLARE_KEY}/g, key)
);

// Hetzner Cloud Server
const server = new hcloud.Server("sme-suite-server", {
    serverType: serverType,
    location: location,
    image: "ubuntu-24.04",
    sshKeys: [sshKey.id],
    firewallIds: [firewall.id.apply((id) => parseInt(id))],
    userData: cloudInit,
    labels: {
        app: "sme-suite",
        environment: environment,
    },
    publicNets: [
        {
            ipv4Enabled: true,
            ipv6Enabled: true,
        },
    ],
});

// Exports
export const serverIp = server.ipv4Address;
export const serverIpv6 = server.ipv6Address;
export const serverStatus = server.status;
export const serverName = server.name;
export const domainName = domain;
export const dnsInstructions = pulumi.interpolate`
Point your DNS records to:
  A record:    ${domain} -> ${server.ipv4Address}
  AAAA record: ${domain} -> ${server.ipv6Address}
`;
