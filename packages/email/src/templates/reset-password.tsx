/** @jsxImportSource react */
import { Button, Text } from "@react-email/components";

import { emailTextStyles, Layout } from "./layout";

export interface ResetPasswordProps {
  url: string;
  name?: string;
}

export function ResetPassword({ url, name }: ResetPasswordProps) {
  return (
    <Layout preview="Reset your Klero password" heading="Reset your password">
      <Text style={emailTextStyles.paragraph}>Hi {name ?? "there"},</Text>
      <Text style={emailTextStyles.paragraph}>
        We received a request to reset the password for your Klero account. Choose a new password
        using the secure link below.
      </Text>
      <Button href={url} style={emailTextStyles.button}>
        Reset password
      </Button>
      <Text style={emailTextStyles.notice}>
        Didn&apos;t request this? You can safely ignore this email. Your password will stay exactly as
        it is.
      </Text>
    </Layout>
  );
}

ResetPassword.PreviewProps = {
  url: "https://app.klero.com/reset?token=preview",
  name: "Jurek",
} satisfies ResetPasswordProps;

export default ResetPassword;
