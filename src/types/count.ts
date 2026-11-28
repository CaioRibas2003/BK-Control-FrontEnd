export type CountItem = { id: number; productId: number; productName: string; barcode: string; productActive: boolean; expirationDate: string; storeQuantity: number; coldRoomQuantity: number }
export type Count = { id: number; creatorId: number; creatorName: string; createdAt: string; editableUntil: string; editable: boolean; version: number; items: CountItem[] }
export type CountPayload = { version?: number; items: { id?: number; productId: number; expirationDate: string; storeQuantity: number; coldRoomQuantity: number }[] }
