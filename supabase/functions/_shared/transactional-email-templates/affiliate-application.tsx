/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'
import { box, brand, button, container, h1, main, row, text } from './_styles.ts'

interface Props { name?: string; email?: string; phone?: string; audience?: string; message?: string }

const Email = ({ name, email, phone, audience, message }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>New affiliate application</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={brand}>CELL SYNC SOLUTIONS</Text>
        <Heading style={h1}>New affiliate application</Heading>
        <Section style={box}>
          <Text style={row}>Name: <strong>{name || '—'}</strong></Text>
          <Text style={row}>Email: {email || '—'}</Text>
          {phone && <Text style={row}>Phone: {phone}</Text>}
        </Section>
        {audience && <Text style={{ ...text, whiteSpace: 'pre-wrap' }}><strong>Where they will share:</strong> {audience}</Text>}
        {message && <Text style={{ ...text, whiteSpace: 'pre-wrap' }}><strong>Message:</strong> {message}</Text>}
        <Button href="https://cellsyncsolutions.com/admin/affiliates" style={button}>Review application</Button>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: 'New affiliate application',
  displayName: 'Affiliate application (to owner)',
  to: 'cellsyncsolutions@gmail.com',
  previewData: { name: 'Sample Applicant', email: 'applicant@example.com', phone: '555-0100', audience: 'Research community newsletter', message: 'I would like to join.' },
} satisfies TemplateEntry
