/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'
import { box, brand, button, container, h1, main, money, muted, row, text } from './_styles.ts'

interface Props { name?: string; orderRef?: string; code?: string; productSales?: number; rate?: number; commission?: number }

const Email = ({ name, orderRef, code, productSales = 0, rate = 0, commission = 0 }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{`A new order used your code${code ? ` ${code}` : ''}`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={brand}>CELL SYNC SOLUTIONS</Text>
        <Heading style={h1}>A new order used your code</Heading>
        <Text style={text}>{name ? `Hi ${name},` : 'Hi there,'} a customer just placed an order with your code.</Text>
        <Section style={box}>
          {orderRef && <Text style={row}>Order: #{orderRef}</Text>}
          {code && <Text style={row}>Code: <strong>{code}</strong></Text>}
          <Text style={row}>Product sales: {money(productSales)}</Text>
          <Text style={row}>Your commission ({rate}%): <strong>{money(commission)}</strong></Text>
        </Section>
        <Text style={muted}>Commission counts once the order is paid, and is removed if the order is canceled or refunded. Customer details are never shared.</Text>
        <Button href="https://cellsyncsolutions.com/affiliate" style={button}>Open my dashboard</Button>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => `New order with your code${d.code ? ` ${d.code}` : ''}`,
  displayName: 'Affiliate sale notice',
  previewData: { name: 'Sample Affiliate', orderRef: 'TEST1234', code: 'SAMPLE15', productSales: 85, rate: 10, commission: 8.5 },
} satisfies TemplateEntry
