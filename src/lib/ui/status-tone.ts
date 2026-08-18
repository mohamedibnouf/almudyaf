import type { OrderStatus } from '@/types/database';
import type { BadgeTone } from '@/components/ui/badge';

/** Presentation-only mapping. Does not change order workflow. */
export function orderStatusTone(status: OrderStatus): BadgeTone {
  switch (status) {
    case 'cancelled':
      return 'error';
    case 'delivered':
    case 'picked_up':
    case 'returned':
    case 'completed':
    case 'ready_for_pickup':
    case 'ready_for_fulfillment':
      return 'success';
    case 'return_due':
    case 'return_in_progress':
      return 'warning';
    case 'active_rental':
      return 'brand';
    default:
      return 'info';
  }
}

export type DeliveryState =
  | 'assigned'
  | 'accepted'
  | 'picked_up'
  | 'on_the_way'
  | 'arrived'
  | 'delivered'
  | 'failed'
  | 'return_assigned'
  | 'return_accepted'
  | 'return_on_the_way'
  | 'return_collected'
  | 'return_delivered_to_branch';

export function deliveryStateTone(state: DeliveryState): BadgeTone {
  switch (state) {
    case 'delivered':
    case 'return_collected':
    case 'return_delivered_to_branch':
      return 'success';
    case 'failed':
      return 'error';
    case 'on_the_way':
    case 'arrived':
    case 'return_on_the_way':
      return 'warning';
    default:
      return 'info';
  }
}
