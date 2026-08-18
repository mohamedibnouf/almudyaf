export { DomainError, isDomainError } from '@/lib/domain/errors';
export { getDomainActor, getDomainContext, getRepositories } from '@/lib/domain/context';
export { createOrder, updateOrderStatus, trackOrder, getOrderForActor } from '@/lib/domain/orders';
export { customerVisibleTimeline, statusesForOrderType } from '@/lib/domain/orders/status';
export {
  checkRentalAvailability,
  checkSaleAvailability,
  reserveRentalInventory,
  releaseRentalReservation,
} from '@/lib/domain/inventory';
export {
  assignDeliveryAgent,
  updateDeliveryTaskStatus,
  listAgentTasks,
  reassignDeliveryTask,
  attachDeliveryProof,
  nextAgentTaskStatuses,
} from '@/lib/domain/delivery';
export { markOrderReady, completePickup } from '@/lib/domain/fulfillment';
export { resolveDeliveryFee } from '@/lib/domain/fulfillment/pricing';
export { createRentalReturn, processReturn } from '@/lib/domain/returns';
export { listBranches, getBranch, listPickupSlots, listAdminBranches, saveBranch, savePickupSlot } from '@/lib/domain/branches';
export { searchCatalog, getCatalogProduct, saveAdminProduct, saveAdminCategory, searchAdminCatalog } from '@/lib/domain/catalog';
export { listCustomerAddresses, createCustomerAddress, updateCustomerAddress } from '@/lib/domain/addresses';
