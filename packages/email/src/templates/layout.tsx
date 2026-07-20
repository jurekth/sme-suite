/** @jsxImportSource react */
import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Row,
  Column,
  Section,
  Text,
} from "@react-email/components";
import type { ReactNode } from "react";

interface LayoutProps {
  preview: string;
  heading: string;
  children: ReactNode;
}

export function Layout({ preview, heading, children }: LayoutProps) {
  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={body}>
        <Container style={outerContainer}>
          <Section style={brandHeader}>
            <Row>
              <Column style={brandMarkColumn}>
                <Text style={brandMark}>K</Text>
              </Column>
              <Column>
                <Text style={wordmark}>Klero</Text>
              </Column>
            </Row>
          </Section>

          <Section style={card}>
            <Text style={eyebrow}>Klero account</Text>
            <Heading style={headingStyle}>{heading}</Heading>
            <Section>{children}</Section>
          </Section>

          <Section style={footerSection}>
            <Text style={footerLead}>Build a website your business can grow with.</Text>
            <Hr style={hr} />
            <Text style={footer}>
              This message was sent automatically by Klero. Please do not reply.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

const body = {
  backgroundColor: "#f4f4f1",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  margin: "0",
  padding: "40px 16px",
};

const outerContainer = {
  margin: "0 auto",
  maxWidth: "560px",
};

const brandHeader = {
  padding: "0 8px 22px",
};

const brandMarkColumn = {
  width: "38px",
};

const brandMark = {
  backgroundColor: "#171717",
  borderRadius: "11px",
  color: "#ffffff",
  fontSize: "16px",
  fontWeight: 700,
  height: "34px",
  lineHeight: "34px",
  margin: "0",
  textAlign: "center" as const,
  width: "34px",
};

const wordmark = {
  color: "#171717",
  fontSize: "22px",
  fontWeight: 700,
  letterSpacing: "-0.5px",
  lineHeight: "34px",
  margin: "0",
};

const card = {
  backgroundColor: "#ffffff",
  border: "1px solid #e6e6e1",
  borderRadius: "24px",
  boxShadow: "0 12px 34px rgba(23, 23, 23, 0.06)",
  padding: "44px 42px",
};

const eyebrow = {
  color: "#737373",
  fontSize: "12px",
  fontWeight: 700,
  letterSpacing: "0.08em",
  margin: "0 0 14px",
  textTransform: "uppercase" as const,
};

const headingStyle = {
  color: "#171717",
  fontSize: "30px",
  fontWeight: 700,
  letterSpacing: "-0.8px",
  lineHeight: "36px",
  margin: "0 0 24px",
};

const footerSection = {
  padding: "26px 20px 0",
};

const hr = {
  borderColor: "#ddddda",
  margin: "18px 0 16px",
};

const footerLead = {
  color: "#525252",
  fontSize: "13px",
  fontWeight: 600,
  lineHeight: "20px",
  margin: "0",
};

const footer = {
  color: "#8a8a85",
  fontSize: "12px",
  lineHeight: "18px",
  margin: "0",
};

export const emailTextStyles = {
  paragraph: {
    color: "#404040",
    fontSize: "15px",
    lineHeight: "24px",
    margin: "0 0 16px",
  },
  muted: {
    color: "#737373",
    fontSize: "13px",
    lineHeight: "20px",
    margin: "20px 0 0",
  },
  button: {
    backgroundColor: "#171717",
    borderRadius: "999px",
    color: "#ffffff",
    display: "inline-block",
    fontSize: "14px",
    fontWeight: 700,
    margin: "8px 0 4px",
    padding: "13px 24px",
    textDecoration: "none",
  },
  notice: {
    backgroundColor: "#f5f5f2",
    border: "1px solid #e8e8e3",
    borderRadius: "14px",
    color: "#666662",
    fontSize: "13px",
    lineHeight: "20px",
    margin: "24px 0 0",
    padding: "14px 16px",
  },
} as const;
