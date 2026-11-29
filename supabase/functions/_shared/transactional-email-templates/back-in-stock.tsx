/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Preview, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  productName?: string
  productUrl?: string
}

const Email = ({ productName = 'Your item', productUrl = 'https://cellsyncsolutions.com' }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{`${productName} is available again`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>{productName} is available</Heading>
        <Text style={text}>
          You asked us to let you know when {productName} was available at Cell Sync Solutions. It's ready to order now.
        </Text>
        <Button href={productUrl} style={button}>View product</Button>
        <Text style={small}>For research use only. You're receiving this one-time notice because you requested it on our site.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Record<string, any>) => `${d.productName ?? 'Your item'} is available`,
  displayName: 'Back in stock',
  previewData: { productName: 'KPV — 10mg', productUrl: 'https://cellsyncsolutions.com/product/kpv' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Inter, Arial, sans-serif' }
const container = { padding: '28px 24px', maxWidth: '560px' }
const h1 = { fontSize: '24px', fontWeight: 800, margin: '0 0 12px', color: 'hsl(30, 6%, 12%)' }
const text = { fontSize: '15px', lineHeight: '24px', color: 'hsl(0, 0%, 8%)' }
const small = { fontSize: '12px', lineHeight: '18px', color: 'hsl(30, 6%, 38%)', marginTop: '24px' }
const button = { backgroundColor: 'hsl(205, 70%, 60%)', color: '#ffffff', padding: '12px 22px', borderRadius: '8px', fontWeight: 700, textDecoration: 'none' }
