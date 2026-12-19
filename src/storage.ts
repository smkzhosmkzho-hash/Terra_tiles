import { initialActivity, initialDeliveries, initialEnquiries, initialWorkflowRecords, products } from './data'
import type { Activity, Delivery, Product, QuoteRequest, WorkflowRecord } from './types'

const keys = {
  enquiries: 'terratile.enquiries',
  products: 'terratile.products',
  deliveries: 'terratile.deliveries',
  activity: 'terratile.activity',
  workflow: 'terratile.workflow',
}

function read<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) as T : fallback
  } catch {
    return fallback
  }
}

function write<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value))
}

export const getEnquiries = (): QuoteRequest[] => read(keys.enquiries, initialEnquiries)
export const saveEnquiries = (value: QuoteRequest[]) => write(keys.enquiries, value)
export const getProducts = (): Product[] => read(keys.products, products)
export const saveProducts = (value: Product[]) => write(keys.products, value)
export const getDeliveries = (): Delivery[] => read(keys.deliveries, initialDeliveries)
export const saveDeliveries = (value: Delivery[]) => write(keys.deliveries, value)
export const getActivity = (): Activity[] => read(keys.activity, initialActivity)
export const saveActivity = (value: Activity[]) => write(keys.activity, value)
export const getWorkflowRecords = (): WorkflowRecord[] => read(keys.workflow, initialWorkflowRecords)
export const saveWorkflowRecords = (value: WorkflowRecord[]) => write(keys.workflow, value)
