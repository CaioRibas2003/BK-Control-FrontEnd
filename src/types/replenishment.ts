export type ReplenishmentItem = {
  id: number
  productId: number
  productName: string
  barcode: string
  productActive: boolean
  quantity: number | null
  replenished: boolean
}

export type Replenishment = {
  id: number
  creatorId: number
  creatorName: string
  createdAt: string
  observation: string | null
  version: number
  items: ReplenishmentItem[]
}

export type ReplenishmentPayload = {
  version?: number
  observation: string | null
  items: { id?: number; productId: number; quantity: number | null }[]
}
