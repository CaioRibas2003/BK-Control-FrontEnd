export type Product = {
  id: number
  name: string
  barcode: string
  price: number
  active: boolean
  createdAt: string
  updatedAt: string
  deletedAt: string | null
}

export type ProductPayload = Pick<Product, 'name' | 'barcode' | 'price'>

export type ProductFormValues = {
  name: string
  barcode: string
  price: string
}

export const emptyProductForm: ProductFormValues = {
  name: '',
  barcode: '',
  price: '',
}
