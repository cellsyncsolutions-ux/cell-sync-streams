import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Link, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  orderNumber?: string
  customerName?: string
  items?: { name: string; quantity: number; unitPrice: number }[]
  total?: number
  shippingMethod?: string
  pointsEarned?: number
  pointsBalance?: number
}

const Email = ({ orderNumber, customerName, items = [], total = 0, shippingMethod, pointsEarned = 0, pointsBalance = 0 }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your Cell Sync Solutions order has been received</Preview>
    <Body style={{ backgroundColor: '#ffffff', fontFamily: 'Helvetica, Arial, sans-serif', color: 'hsl(0, 0%, 8%)' }}>
      <Container style={{ padding: '28px 24px', maxWidth: '560px' }}>
        <Text>CELL SYNC SOLUTIONS</Text>
        <Heading>Order received{orderNumber ? ` #${orderNumber}` : ''}</Heading>
        <Text>{customerName ? `Hi ${customerName},` : 'Hi there,'} we have received your order. No payment was collected through this checkout.</Text>
        <Section>
          {items.map((item, index) => <Text key={index}>{item.name} × {item.quantity} — ${(item.unitPrice * item.quantity).toFixed(2)}</Text>)}
          <Text>Order total (including shipping): ${total.toFixed(2)}</Text>
          {shippingMethod && <Text>Shipping: {shippingMethod}</Text>}
        </Section>
        <Text>Points earned: +{pointsEarned.toLocaleString()} pts</Text>
        <Text>Your points balance: {pointsBalance.toLocaleString()} pts</Text>
        <Link href="https://cellsyncsolutions.com/account">View your orders</Link>
        <Text>All products are for research use only. We cannot provide instructions or advice on any form of use. Not for human or veterinary use.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: 'Your Cell Sync Solutions order has been received',
  displayName: 'Order confirmation',
  previewData: { orderNumber: 'TEST1234', customerName: 'Test Shopper', total: 27.69, shippingMethod: 'USPS Ground Advantage', items: [{ name: 'BPC-157 — 5mg', quantity: 1, unitPrice: 20 }], pointsEarned: 400, pointsBalance: 400 },
} satisfies TemplateEntry