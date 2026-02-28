// services/ProductInventoryService.ts
import api from '@/api'

export const ProductInventoryService = {
  async getStock(productId: number, inventoryId: number, supplierId?: number | null) {
    const params = new URLSearchParams({
      product: String(productId),
      inventory: String(inventoryId),
    })
    if (supplierId) params.append('supplier', String(supplierId))
    const res = await api.get(`/api/product-inventories?${params.toString()}`)
    return res.data
  },
}
