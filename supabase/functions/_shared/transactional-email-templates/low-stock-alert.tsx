/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Preview, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Item { name: string; quantity: number; threshold: number }
interface Props { items?: Item[] }

const Email = ({ items = [] }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{`${items.length} item${items.length === 1 ? ' is' : 's are'} running low`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Low stock alert</Heading>
        <Text style={text}>A new order just brought these items to or below their low-stock level:</Text>
        {items.map((i) => (
          <Text key={i.name} style={row}>
            <strong>{i.name}</strong> — {i.quantity === 0 ? 'out of stock' : `${i.quantity} left`} (alert at {i.threshold})
          </Text>
        ))}
        <Button href="https://cellsyncsolutions.com/admin/inventory" style={button}>Open inventory</Button>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => `Low stock: ${(d.items ?? []).map((i: Item) => i.name).join(', ') || 'items running low'}`.slice(0, 150),
  displayName: 'Low stock alert (to admin)',
  to: 'cellsyncsolutions@gmail.com',
  previewData: { items: [{ name: 'BPC-157 — 5mg', quantity: 3, threshold: 5 }] },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Inter, Arial, sans-serif' }
const container = { padding: '28px 24px', maxWidth: '560px' }
const h1 = { fontSize: '24px', fontWeight: 800, margin: '0 0 12px', color: 'hsl(30, 6%, 12%)' }
const text = { fontSize: '15px', lineHeight: '24px', color: 'hsl(0, 0%, 8%)' }
const row = { fontSize: '15px', lineHeight: '22px', margin: '4px 0', color: 'hsl(0, 0%, 8%)' }
const button = { backgroundColor: 'hsl(205, 70%, 60%)', color: '#ffffff', padding: '12px 22px', borderRadius: '8px', fontWeight: 700, textDecoration: 'none', marginTop: '16px' }
