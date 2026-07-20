/** @jsxImportSource react */
import { Column, Row, Section, Text } from "@react-email/components";

import { emailTextStyles, Layout } from "./layout";

export interface WelcomeProps {
  name?: string;
}

export function Welcome({ name }: WelcomeProps) {
  return (
    <Layout preview="Welcome to Klero" heading="Welcome to Klero">
      <Text style={emailTextStyles.paragraph}>Hi {name ?? "there"},</Text>
      <Text style={emailTextStyles.paragraph}>
        Your Klero workspace is ready. Everything you need to create, manage, and grow your business
        website now lives in one calm place.
      </Text>
      <Section style={steps}>
        <Row style={stepRow}>
          <Column style={stepNumber}>1</Column>
          <Column><Text style={stepText}>Create your first business project</Text></Column>
        </Row>
        <Row style={stepRow}>
          <Column style={stepNumber}>2</Column>
          <Column><Text style={stepText}>Shape your pages and visual brand</Text></Column>
        </Row>
        <Row>
          <Column style={stepNumber}>3</Column>
          <Column><Text style={stepText}>Publish and start reaching customers</Text></Column>
        </Row>
      </Section>
      <Text style={emailTextStyles.muted}>We&apos;re glad you&apos;re here. — The Klero team</Text>
    </Layout>
  );
}

const steps = {
  backgroundColor: "#f5f5f2",
  border: "1px solid #e8e8e3",
  borderRadius: "16px",
  margin: "24px 0 4px",
  padding: "18px",
};

const stepRow = { marginBottom: "12px" };
const stepNumber = {
  backgroundColor: "#171717",
  borderRadius: "999px",
  color: "#ffffff",
  fontSize: "12px",
  fontWeight: 700,
  height: "24px",
  lineHeight: "24px",
  textAlign: "center" as const,
  width: "24px",
};
const stepText = {
  color: "#404040",
  fontSize: "14px",
  fontWeight: 600,
  lineHeight: "24px",
  margin: "0 0 0 12px",
};

Welcome.PreviewProps = { name: "Jurek" } satisfies WelcomeProps;

export default Welcome;
