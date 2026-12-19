export type EnquiryStatus = 'New' | 'Contacted' | 'Quote in progress' | 'Won' | 'Lost'
export type QuoteStatus = 'Draft' | 'Awaiting approval' | 'Sent' | 'Accepted' | 'Declined'
export type OrderStatus = 'Confirmed' | 'Preparing' | 'Ready for delivery' | 'Dispatched' | 'Delivered'
export type DeliveryStatus = 'Scheduled' | 'Confirmed' | 'Dispatched' | 'Delivered' | 'Delayed'

export interface Product {
  id: string
  name: string
  category: string
  material: string
  dimensions: string
  finish: string
  color: string
  price: number
  stock: number
  reorderAt: number
  image: string
  description: string
  sku: string
}

export interface QuoteRequest {
  id: string
  name: string
  email: string
  phone: string
  address: string
  product: string
  area: number
  unit: string
  timeframe: string
  notes: string
  status: EnquiryStatus
  salesperson: string
  followUp: string
  createdAt: string
}

export interface Activity {
  id: string
  message: string
  detail: string
  time: string
  kind: 'lead' | 'approval' | 'stock' | 'order' | 'system'
}

export interface Delivery {
  id: string
  customer: string
  address: string
  date: string
  window: string
  status: DeliveryStatus
  order: string
}

export interface WorkflowRecord {
  id: string
  customer: string
  product: string
  total: string
  status: 'Draft' | 'Awaiting approval' | 'Sent' | 'Accepted' | 'Declined' | 'Confirmed' | 'Preparing' | 'Ready for delivery' | 'Dispatched' | 'Delivered'
  type: 'quote' | 'order'
}
