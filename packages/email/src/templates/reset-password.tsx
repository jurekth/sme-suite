/** @jsxImportSource react */
import { Button, Text } from "@react-email/components";

import { Layout } from "./layout";

export interface ResetPasswordProps {
  url: string;
  name?: string;
}

export function ResetPassword({ url, name }: ResetPasswordProps) {
  return (
    <Layout preview="Reset your password" heading="Reset your password">
      <Text style={text}>Hi {name ?? "there"},</Text>
      <Text style={text}>
        We received a request to reset your password. Click below to choose a new one. This link
        expires shortly.
      </Text>
      <Button href={url} style={button}>
        Reset password
      </Button>
      <Text style={muted}>
        If you didn&apos;t request this, you can safely ignore this email — your password won&apos;t
        change.
      </Text>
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

ResetPassword.PreviewProps = {
  url: "https://app.example.com/reset?token=preview",
  name: "Jurek",
} satisfies ResetPasswordProps;

export default ResetPassword;
