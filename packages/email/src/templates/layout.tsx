/** @jsxImportSource react */
import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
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
        <Container style={container}>
          <Heading style={headingStyle}>{heading}</Heading>
          <Section>{children}</Section>
          <Hr style={hr} />
          <Text style={footer}>SME Suite — sent automatically, please do not reply.</Text>
        </Container>
      </Body>
    </Html>
  );
}

const body = {
  backgroundColor: "#f4f4f5",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  padding: "24px 0",
};

const container = {
  backgroundColor: "#ffffff",
  borderRadius: "8px",
  margin: "0 auto",
  maxWidth: "480px",
  padding: "32px",
};

const headingStyle = {
  color: "#18181b",
  fontSize: "22px",
  fontWeight: 600,
  margin: "0 0 16px",
};

const hr = {
  borderColor: "#e4e4e7",
  margin: "24px 0 16px",
};

const footer = {
  color: "#a1a1aa",
  fontSize: "12px",
  margin: 0,
};
