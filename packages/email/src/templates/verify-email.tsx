/** @jsxImportSource react */
import { Button, Text } from "@react-email/components";

import { Layout } from "./layout";

export interface VerifyEmailProps {
  url: string;
  name?: string;
}

export function VerifyEmail({ url, name }: VerifyEmailProps) {
  return (
    <Layout preview="Confirm your email address" heading="Confirm your email">
      <Text style={text}>Hi {name ?? "there"},</Text>
      <Text style={text}>
        Thanks for signing up. Please confirm your email address to activate your account.
      </Text>
      <Button href={url} style={button}>
        Verify email
      </Button>
      <Text style={muted}>If you didn&apos;t create an account, you can ignore this email.</Text>
    </Layout>
  );
}

const text = { color: "#3f3f46", fontSize: "14px", lineHeight: "22px", margin: "0 0 12px" };
const muted = { color: "#71717a", fontSize: "13px", lineHeight: "20px", margin: "16px 0 0" };
const button = {
  backgroundColor: "#18181b",
  borderRadius: "6px",
  color: "#ffffff",
  display: "inline-block",
  fontSize: "14px",
  fontWeight: 600,
  padding: "10px 20px",
  textDecoration: "none",
};

VerifyEmail.PreviewProps = {
  url: "https://app.example.com/verify?token=preview",
  name: "Jurek",
} satisfies VerifyEmailProps;

export default VerifyEmail;
