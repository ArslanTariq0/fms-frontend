// services/ProductInventoryService.ts
import api from '@/api'

export const ProductInventoryService = {
  async getStock(productId: number, inventoryId: number) {
    const res = await api.get(
      `/api/product-inventories?product=${productId}&inventory=${inventoryId}`,
    )
    return res.data
  },
}
