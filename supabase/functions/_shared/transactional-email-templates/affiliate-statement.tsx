/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'
import { box, brand, button, container, h1, main, money, muted, row, text } from './_styles.ts'

interface Props { name?: string; monthLabel?: string; orders?: number; productSales?: number; commission?: number; earned?: number; paid?: number; balance?: number; pending?: number }

const Email = ({ name, monthLabel = 'last month', orders = 0, productSales = 0, commission = 0, earned = 0, paid = 0, balance = 0, pending = 0 }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{`Your affiliate summary for ${monthLabel}`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={brand}>CELL SYNC SOLUTIONS</Text>
        <Heading style={h1}>Your summary for {monthLabel}</Heading>
        <Text style={text}>{name ? `Hi ${name},` : 'Hi there,'} here is how your codes did.</Text>
        <Section style={box}>
          <Text style={row}>Orders with your codes: <strong>{orders}</strong></Text>
          <Text style={row}>Product sales: {money(productSales)}</Text>
          <Text style={row}>Commission for the month: <strong>{money(commission)}</strong></Text>
        </Section>
        <Section style={box}>
          <Text style={row}>Commission earned to date: {money(earned)}</Text>
          <Text style={row}>Paid to you to date: {money(paid)}</Text>
          <Text style={row}>Balance owed: <strong>{money(balance)}</strong></Text>
          {pending > 0 && <Text style={muted}>Another {money(pending)} is on orders that are not paid yet.</Text>}
        </Section>
        <Button href="https://cellsyncsolutions.com/affiliate" style={button}>Open my dashboard</Button>
        <Text style={muted}>Commission is based on product sales after discounts. Shipping is not included, and canceled or refunded orders earn nothing.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => `Your affiliate summary for ${d.monthLabel ?? 'last month'}`,
  displayName: 'Affiliate monthly summary',
  previewData: { name: 'Sample Affiliate', monthLabel: 'November 2026', orders: 3, productSales: 255, commission: 25.5, earned: 60, paid: 30, balance: 30, pending: 8.5 },
} satisfies TemplateEntry
