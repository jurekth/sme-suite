/** @jsxImportSource react */
import { Text } from "@react-email/components";

import { Layout } from "./layout";

export interface WelcomeProps {
  name?: string;
}

export function Welcome({ name }: WelcomeProps) {
  return (
    <Layout preview="Welcome to SME Suite" heading="Welcome to SME Suite">
      <Text style={text}>Hi {name ?? "there"},</Text>
      <Text style={text}>
        Your account is ready. You can now create a project, build your site, and publish it to the
        web.
      </Text>
      <Text style={text}>We&apos;re glad to have you on board.</Text>
    </Layout>
  );
}

const text = { color: "#3f3f46", fontSize: "14px", lineHeight: "22px", margin: "0 0 12px" };

Welcome.PreviewProps = { name: "Jurek" } satisfies WelcomeProps;

export default Welcome;
