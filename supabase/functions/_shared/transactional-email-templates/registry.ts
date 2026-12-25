import type { ComponentType } from 'npm:react@18.3.1'
import { template as orderFulfilledTemplate } from './order-fulfilled.tsx'
import { template as backInStockTemplate } from './back-in-stock.tsx'
import { template as lowStockTemplate } from './low-stock-alert.tsx'
import { template as orderConfirmedTemplate } from './order-confirmed.tsx'
import { template as affiliateInviteTemplate } from './affiliate-invite.tsx'
import { template as affiliateSaleTemplate } from './affiliate-sale.tsx'
import { template as affiliateStatementTemplate } from './affiliate-statement.tsx'
import { template as contactMessageTemplate } from './contact-message.tsx'
import { template as affiliateApplicationTemplate } from './affiliate-application.tsx'

export interface TemplateEntry {
  component: ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  displayName?: string
  previewData?: Record<string, any>
  /** Fixed recipient — overrides caller-provided recipientEmail when set. */
  to?: string
}

/**
 * Template registry — maps template names to their React Email components.
 * Import and register new templates here after creating them in this directory.
 *
 * Example:
 *   import { template as welcomeTemplate } from './welcome.tsx'
 *   // then add to TEMPLATES: 'welcome': welcomeTemplate
 */
export const TEMPLATES: Record<string, TemplateEntry> = {
  'order-confirmed': orderConfirmedTemplate,
  'order-fulfilled': orderFulfilledTemplate,
  'back-in-stock': backInStockTemplate,
  'low-stock-alert': lowStockTemplate,
  'affiliate-invite': affiliateInviteTemplate,
  'affiliate-sale': affiliateSaleTemplate,
  'affiliate-statement': affiliateStatementTemplate,
  'contact-message': contactMessageTemplate,
  'affiliate-application': affiliateApplicationTemplate,
}
