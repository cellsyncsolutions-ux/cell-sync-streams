/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'
import { box, brand, button, container, h1, main, muted, row, text } from './_styles.ts'

interface Props { name?: string; email?: string; rate?: number; codes?: { code: string; discount: number }[] }

const Email = ({ name, email, rate, codes = [] }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your Cell Sync Solutions affiliate dashboard is ready</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={brand}>CELL SYNC SOLUTIONS</Text>
        <Heading style={h1}>Your affiliate dashboard is ready</Heading>
        <Text style={text}>{name ? `Hi ${name},` : 'Hi there,'} you can now see your codes, the orders placed with them, your commission and your payments in one place.</Text>
        {codes.length > 0 && (
          <Section style={box}>
            {codes.map((c) => <Text key={c.code} style={row}><strong>{c.code}</strong> — {c.discount}% off for customers</Text>)}
            {typeof rate === 'number' && <Text style={muted}>Your commission: {rate}% of product sales after discounts (shipping not included).</Text>}
          </Section>
        )}
        <Text style={text}>To open it, create an account{email ? ` with this email address (${email})` : ' with the email address this message was sent to'}, confirm it from the email we send, then sign in.</Text>
        <Button href="https://cellsyncsolutions.com/auth?redirect=/affiliate" style={button}>Open my dashboard</Button>
        <Text style={muted}>All products are for research use only. Please do not make health, treatment or usage claims when sharing your code.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: 'Your Cell Sync Solutions affiliate dashboard is ready',
  displayName: 'Affiliate invitation',
  previewData: { name: 'Sample Affiliate', email: 'affiliate@example.com', rate: 10, codes: [{ code: 'SAMPLE15', discount: 15 }] },
} satisfies TemplateEntry
