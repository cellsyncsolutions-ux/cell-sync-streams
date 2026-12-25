/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'
import { box, brand, button, container, h1, main, muted, row, text } from './_styles.ts'

interface Props { name?: string; email?: string; topic?: string; orderRef?: string; message?: string }

const Email = ({ name, email, topic, orderRef, message }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>New message from the website contact form</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={brand}>CELL SYNC SOLUTIONS</Text>
        <Heading style={h1}>New contact form message</Heading>
        <Section style={box}>
          <Text style={row}>From: <strong>{name || '—'}</strong></Text>
          <Text style={row}>Email: {email || '—'}</Text>
          <Text style={row}>Topic: {topic || 'general'}</Text>
          {orderRef && <Text style={row}>Order number: {orderRef}</Text>}
        </Section>
        <Text style={{ ...text, whiteSpace: 'pre-wrap' }}>{message}</Text>
        <Text style={muted}>Reply to this email to answer the sender directly.</Text>
        <Button href="https://cellsyncsolutions.com/admin/messages" style={button}>Open messages</Button>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: 'New contact form message',
  displayName: 'Contact form message (to owner)',
  to: 'cellsyncsolutions@gmail.com',
  previewData: { name: 'Sample Visitor', email: 'visitor@example.com', topic: 'order', orderRef: 'TEST1234', message: 'Hello, I have a question about my order.' },
} satisfies TemplateEntry
