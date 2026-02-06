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

const indent = (str: string, spaces: number) =>
    str.split("\n").map(line => " ".repeat(spaces) + line).join("\n");

// SSH Key for server access
const sshKey = new hcloud.SshKey("sme-suite-ssh-key", {
    publicKey: config.require("sshPublicKey"),
});

const floatingIp = new hcloud.FloatingIp("sme-suite-floating-ip", {
    type: "ipv4",
    homeLocation: "fsn1",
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

const userData = pulumi.all([githubUsername, githubToken, cloudflareCert, cloudflareKey])
    .apply(([user, token, cert, key]) => `
#cloud-config
users:
  - name: deploy
    groups: sudo, docker
    shell: /bin/bash
    sudo: ["ALL=(ALL) NOPASSWD:ALL"]
    ssh_authorized_keys:
      - ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAACAQDNAP0fNCTMrIsXXmtqUykroj0JU5jUlm3SsKGkk2piY8LgMNuNivlWC4UwgymzADXVzg1bwJAHhj+FjZM4+jH/pHOmckJP9gCYJaPmoKbawS0tRbvwirwNuYcvVh3yk8qM5Sg7cHqLbFMJ3/MiNNeIHJ8WCuJFGcrmEWb86C1NiysLekObBUmxU0fvlLb2Ic0Fbc8zP4mXIKKl1S1RSe5OdKTVCfI6+6fmJyViEVAHDAmce8x3wLNWc3o9UqI0vekWIiZUN5Bg6/podTNr/qmacGd4U0nhsUD0c6hKz1409KWexsNVRJkag22qTgwxT5vazU4re+ciIB12GeMNCXDS3wLo3TyQg+RCH6RhYW0BechdxAWfPZvCB7n5xFBywhi5flgbBTN/dsiWGdtVvH4lWg521V6aSIJMI71X6zt6RTy97KqeaVlQYBlB7jLxiQqvo11FjBunMwcEbKWbyrSD/lsOdI9D3V1PrpexlCSzAiI/mo1ktkdDFlT166JaN8oNdBFxfqxibZOzX0bD7xncbNEueWZJbxH6X1pblhc4PDSJ5kR+Z+QkNzO8J115MLUrlBJYCwIH/xeCw59vA4qZjhPoEYSB0GcHDeF3dH/8/gz08gHqspYC4ECzxpZ5mEVjWGTf9NUWJv1THbqlFF3s/fBWriJwmG3RySQVSBt7kQ== jurek_orthner@protonmail.ch

package_update: true
package_upgrade: true

packages:
  - docker.io
  - docker-compose
  - git
  - curl

write_files:
  - path: /opt/sme-suite/cert.pem
    permissions: "0600"
    content: |
${indent(cert, 6)}
  - path: /opt/sme-suite/key.pem
    permissions: "0600"
    content: |
${indent(key, 6)}
  - path: /opt/sme-suite/docker-compose.yml
    content: |
      services:
        caddy:
          image: caddy:2-alpine
          restart: unless-stopped
          ports: ["80:80", "443:443"]
          volumes:
            - ./Caddyfile:/etc/caddy/Caddyfile:ro
            - ./cert.pem:/etc/caddy/cert.pem:ro
            - ./key.pem:/etc/caddy/key.pem:ro
            - caddy_data:/data
            - caddy_config:/config
          depends_on: [app]
          networks: [sme-network]
        app:
          image: ghcr.io/jurekth/sme-suite:latest
          restart: unless-stopped
          environment:
            - NODE_ENV=production
            - CORS_ORIGIN=${corsOrigin}
          expose: ["3000"]
          networks: [sme-network]
      volumes:
        caddy_data:
        caddy_config:
      networks:
        sme-network:
          driver: bridge

  - path: /opt/sme-suite/Caddyfile
    content: |
      ${domain} {
        tls /etc/caddy/cert.pem /etc/caddy/key.pem
        reverse_proxy app:3000
        encode gzip
      }

  - path: /etc/systemd/system/sme-suite.service
    content: |
      [Unit]
      Description=SME Suite Application
      After=docker.service
      Requires=docker.service
      [Service]
      Type=oneshot
      RemainAfterExit=yes
      WorkingDirectory=/opt/sme-suite
      ExecStartPre=/usr/bin/docker-compose pull
      ExecStart=/usr/bin/docker-compose up -d --remove-orphans
      ExecStop=/usr/bin/docker-compose down
      [Install]
      WantedBy=multi-user.target

runcmd:
  - chown -R deploy:deploy /opt/sme-suite
  - systemctl enable docker
  - systemctl start docker
  - while ! docker info >/dev/null 2>&1; do sleep 1; done
  - echo "${token}" | docker login ghcr.io -u "${user}" --password-stdin
  - systemctl enable sme-suite.service
  - systemctl start sme-suite.service
`);

// Hetzner Cloud Server
const server = new hcloud.Server("sme-suite-server", {
    serverType: serverType,
    location: location,
    image: "ubuntu-24.04",
    sshKeys: [sshKey.id],
    firewallIds: [firewall.id.apply((id) => parseInt(id))],
    userData: userData,
    labels: {
        app: "sme-suite",
        environment: environment,
    },
});

const floatingIpAssignment = new hcloud.FloatingIpAssignment("sme-suite-floating-ip-assignment", {
    floatingIpId: floatingIp.id.apply(id => parseInt(id)),
    serverId: server.id.apply(id => parseInt(id)),
});

// Exports
export const serverIp = floatingIp.ipAddress;
export const serverIpv6 = server.ipv6Address;
export const serverStatus = server.status;
export const serverName = server.name;
export const domainName = domain;
export const dnsInstructions = pulumi.interpolate`
Point your DNS records to:
  A record:    ${domain} -> ${server.ipv4Address}
  AAAA record: ${domain} -> ${server.ipv6Address}
`;
