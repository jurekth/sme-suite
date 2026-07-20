/** @jsxImportSource react */
import { Button, Text } from "@react-email/components";

import { emailTextStyles, Layout } from "./layout";

export interface VerifyEmailProps {
  url: string;
  name?: string;
}

export function VerifyEmail({ url, name }: VerifyEmailProps) {
  return (
    <Layout preview="Confirm your email for Klero" heading="Confirm your email">
      <Text style={emailTextStyles.paragraph}>Hi {name ?? "there"},</Text>
      <Text style={emailTextStyles.paragraph}>
        You&apos;re one step away from building with Klero. Confirm your email address so we know it
        belongs to you.
      </Text>
      <Button href={url} style={emailTextStyles.button}>
        Confirm email address
      </Button>
      <Text style={emailTextStyles.notice}>
        If you didn&apos;t create a Klero account, no action is needed and you can ignore this email.
      </Text>
    </Layout>
  );
}

VerifyEmail.PreviewProps = {
  url: "https://app.klero.com/verify?token=preview",
  name: "Jurek",
} satisfies VerifyEmailProps;

export default VerifyEmail;
