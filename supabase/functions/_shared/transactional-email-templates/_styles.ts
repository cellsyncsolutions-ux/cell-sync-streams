export const main = { backgroundColor: '#ffffff', fontFamily: 'Helvetica, Arial, sans-serif', color: 'hsl(0, 0%, 8%)' }
export const container = { padding: '28px 24px', maxWidth: '560px' }
export const brand = { fontSize: '12px', letterSpacing: '2px', fontWeight: 700, color: 'hsl(205, 70%, 45%)' }
export const h1 = { fontSize: '22px', fontWeight: 800, margin: '8px 0 16px' }
export const text = { fontSize: '15px', lineHeight: '22px', margin: '0 0 12px' }
export const muted = { fontSize: '13px', lineHeight: '19px', color: 'hsl(0, 0%, 40%)', margin: '0 0 10px' }
export const row = { fontSize: '15px', lineHeight: '22px', margin: '0 0 4px' }
export const button = { backgroundColor: 'hsl(205, 70%, 55%)', color: '#ffffff', padding: '12px 20px', borderRadius: '6px', fontWeight: 700, textDecoration: 'none', display: 'inline-block', margin: '8px 0 16px' }
export const box = { border: '1px solid hsl(0, 0%, 88%)', borderRadius: '8px', padding: '14px 16px', margin: '0 0 16px' }
export const money = (n: unknown) => `$${Number(n ?? 0).toFixed(2)}`
