import type { Activity, Delivery, Product, QuoteRequest, WorkflowRecord } from './types'

export const products: Product[] = [
  {
    id: 'heritage-clay', name: 'Heritage Clay', category: 'Clay', material: 'Natural clay',
    dimensions: '265 × 165 mm', finish: 'Hand-finished', color: 'Burnt sienna', price: 2.85, stock: 1280, reorderAt: 500,
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1100&q=85',
    description: 'A naturally warm, time-honoured profile with the subtle variation that makes every roof its own.',
    sku: 'TT-CL-104',
  },
  {
    id: 'slate-line', name: 'Slate Line', category: 'Concrete', material: 'High-density concrete',
    dimensions: '420 × 330 mm', finish: 'Smooth matte', color: 'Graphite', price: 1.95, stock: 340, reorderAt: 400,
    image: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1100&q=85',
    description: 'Clean lines and a deep, quiet charcoal tone bring a contemporary edge to classic architecture.',
    sku: 'TT-CO-218',
  },
  {
    id: 'meadow-green', name: 'Meadow Green', category: 'Clay', material: 'Glazed clay',
    dimensions: '265 × 165 mm', finish: 'Satin glaze', color: 'Moss green', price: 3.2, stock: 870, reorderAt: 350,
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1100&q=85',
    description: 'A soft, earthy green glaze inspired by the landscapes around us, with lasting colour and character.',
    sku: 'TT-CL-322',
  },
  {
    id: 'coastal-sand', name: 'Coastal Sand', category: 'Concrete', material: 'High-density concrete',
    dimensions: '420 × 330 mm', finish: 'Fine grain', color: 'Warm limestone', price: 2.1, stock: 620, reorderAt: 300,
    image: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1100&q=85',
    description: 'An easy, sun-washed neutral that pairs beautifully with natural stone, timber, and lime render.',
    sku: 'TT-CO-405',
  },
]

export const initialEnquiries: QuoteRequest[] = [
  { id: 'ENQ-2408', name: 'Oliver Bennett', email: 'oliver.b@example.com', phone: '+44 7700 900123', address: 'Bath, BA1 2NT', product: 'Heritage Clay', area: 118, unit: 'm²', timeframe: '1–3 months', notes: 'Victorian terrace renovation', status: 'New', salesperson: 'Maya Chen', followUp: '2026-12-16', createdAt: '2026-12-14T09:10:00.000Z' },
  { id: 'ENQ-2407', name: 'Amara Patel', email: 'amara.p@example.com', phone: '+44 7700 900245', address: 'Bristol, BS8 3QH', product: 'Slate Line', area: 164, unit: 'm²', timeframe: 'As soon as possible', notes: 'Replacing damaged roof', status: 'Quote in progress', salesperson: 'James Ford', followUp: '2026-12-15', createdAt: '2026-12-13T15:40:00.000Z' },
  { id: 'ENQ-2406', name: 'Freya Wilson', email: 'freya.w@example.com', phone: '+44 7700 900351', address: 'Frome, BA11 1AB', product: 'Meadow Green', area: 92, unit: 'm²', timeframe: '3–6 months', notes: 'New build, cottage style', status: 'Contacted', salesperson: 'Maya Chen', followUp: '2026-12-18', createdAt: '2026-12-12T11:25:00.000Z' },
]

export const initialDeliveries: Delivery[] = [
  { id: 'DLV-118', customer: 'Noah & Co. Builders', address: '14 Park Road, Bristol BS6', date: '2026-12-16', window: '08:00–12:00', status: 'Confirmed', order: 'ORD-632' },
  { id: 'DLV-117', customer: 'Hearthstone Homes', address: '8 Orchard Lane, Bath BA2', date: '2026-12-17', window: '12:00–16:00', status: 'Scheduled', order: 'ORD-631' },
  { id: 'DLV-116', customer: 'Amara Patel', address: '22 Queens Avenue, Bristol BS8', date: '2026-12-18', window: '08:00–12:00', status: 'Scheduled', order: 'ORD-630' },
]

export const initialWorkflowRecords: WorkflowRecord[] = [
  { id: 'QT-449', customer: 'Oliver Bennett', product: 'Heritage Clay', total: '£5,460.00', status: 'Awaiting approval', type: 'quote' },
  { id: 'QT-448', customer: 'Hearthstone Homes', product: 'Coastal Sand', total: '£4,830.00', status: 'Sent', type: 'quote' },
  { id: 'ORD-632', customer: 'Noah & Co. Builders', product: 'Heritage Clay', total: '£6,420.00', status: 'Preparing', type: 'order' },
  { id: 'ORD-631', customer: 'Hearthstone Homes', product: 'Coastal Sand', total: '£4,830.00', status: 'Confirmed', type: 'order' },
]

export const initialActivity: Activity[] = [
  { id: 'a1', message: 'New enquiry received', detail: 'Oliver Bennett · Heritage Clay · 118 m²', time: 'Today, 09:10', kind: 'lead' },
  { id: 'a5', message: 'Sample automation notification sent', detail: 'Demo workflow email · Oliver Bennett', time: 'Today, 09:11', kind: 'system' },
  { id: 'a2', message: 'Stock flagged for review', detail: 'Slate Line is below its reorder threshold', time: 'Today, 08:42', kind: 'stock' },
  { id: 'a3', message: 'Quote approved by manager', detail: 'QT-448 · Hearthstone Homes', time: 'Yesterday, 16:20', kind: 'approval' },
  { id: 'a4', message: 'Order status changed', detail: 'ORD-632 is preparing for dispatch', time: 'Yesterday, 14:05', kind: 'order' },
]
