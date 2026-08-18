'use server';

import { revalidatePath } from 'next/cache';
import { DomainError } from '@/lib/domain/errors';
import { getDomainActor, getRepositories } from '@/lib/domain/context';
import {
  assignDeliveryAgent,
  attachDeliveryProof,
  createRentalReturn,
  processReturn,
  reassignDeliveryTask,
  saveAdminCategory,
  saveAdminProduct,
  saveBranch,
  savePickupSlot,
  updateDeliveryTaskStatus,
} from '@/lib/domain';
import { canManageCustomers } from '@/lib/domain/authz';
import { removeStorageObject, uploadDeliveryProof, uploadProductImage } from '@/lib/services/storage.service';
import type {
  DeliveryTaskStatus,
  DeliveryTaskType,
  OfferingType,
  OrderStatus,
  Product,
  ProductCategory,
  UserStatus,
} from '@/types/database';

function toActionError(error: unknown): { error: string } {
  if (error instanceof DomainError) return { error: error.code };
  console.error('[almudyaf] Ops action failed');
  return { error: 'unexpected' };
}

export async function assignOpsDeliveryTask(input: {
  orderId: string;
  agentId: string;
  taskType: DeliveryTaskType;
  scheduledAt?: string;
  notes?: string;
}) {
  try {
    await assignDeliveryAgent(getRepositories(), await getDomainActor(), input);
    revalidatePath('/admin/delivery');
    revalidatePath(`/admin/orders/${input.orderId}`);
    return { success: true };
  } catch (error) {
    return toActionError(error);
  }
}

export async function reassignOpsDeliveryTask(taskId: string, agentId: string, note?: string) {
  try {
    await reassignDeliveryTask(getRepositories(), await getDomainActor(), { taskId, agentId, note });
    revalidatePath('/admin/delivery');
    revalidatePath('/agent');
    return { success: true };
  } catch (error) {
    return toActionError(error);
  }
}

export async function updateOpsDeliveryStatus(taskId: string, status: DeliveryTaskStatus, note?: string) {
  try {
    await updateDeliveryTaskStatus(getRepositories(), await getDomainActor(), { taskId, status, note });
    revalidatePath('/admin/delivery');
    revalidatePath('/agent');
    revalidatePath(`/agent/tasks/${taskId}`);
    return { success: true };
  } catch (error) {
    return toActionError(error);
  }
}

export async function saveOpsProduct(product: Product) {
  try {
    const saved = await saveAdminProduct(getRepositories(), await getDomainActor(), product);
    revalidatePath('/admin/products');
    revalidatePath('/admin/inventory');
    return { success: true, id: saved.id };
  } catch (error) {
    return toActionError(error);
  }
}

export async function saveOpsCategory(category: ProductCategory) {
  try {
    await saveAdminCategory(getRepositories(), await getDomainActor(), category);
    revalidatePath('/admin/categories');
    return { success: true };
  } catch (error) {
    return toActionError(error);
  }
}

export async function saveOpsBranch(form: FormData) {
  try {
    const now = new Date().toISOString();
    await saveBranch(getRepositories(), await getDomainActor(), {
      id: String(form.get('id') || crypto.randomUUID()),
      name_ar: String(form.get('name_ar') || ''),
      name_en: String(form.get('name_en') || '') || null,
      city_ar: String(form.get('city_ar') || '') || null,
      city_en: String(form.get('city_en') || '') || null,
      address_ar: String(form.get('address_ar') || '') || null,
      address_en: String(form.get('address_en') || '') || null,
      latitude: form.get('latitude') ? Number(form.get('latitude')) : null,
      longitude: form.get('longitude') ? Number(form.get('longitude')) : null,
      phone: String(form.get('phone') || '') || null,
      working_hours: { hours: String(form.get('opening_hours') || '') },
      is_active: form.get('is_active') === 'on' || form.get('is_active') === 'true',
      created_at: now,
      updated_at: now,
    });
    revalidatePath('/admin/branches');
    return { success: true };
  } catch (error) {
    return toActionError(error);
  }
}

export async function saveOpsPickupSlot(form: FormData) {
  try {
    await savePickupSlot(getRepositories(), await getDomainActor(), {
      id: String(form.get('id') || crypto.randomUUID()),
      branch_id: String(form.get('branch_id') || ''),
      date: String(form.get('date') || ''),
      start_time: String(form.get('start_time') || ''),
      end_time: String(form.get('end_time') || ''),
      max_orders: Number(form.get('max_orders') || 0),
      is_active: form.get('is_active') === 'on' || form.get('is_active') === 'true',
    });
    revalidatePath('/admin/pickup-slots');
    return { success: true };
  } catch (error) {
    return toActionError(error);
  }
}

export async function createOpsReturn(input: {
  orderId: string;
  items: Array<{ productId: string; expectedQuantity: number; returnedQuantity: number }>;
  notes?: string;
}) {
  try {
    await createRentalReturn(getRepositories(), await getDomainActor(), input);
    revalidatePath('/admin/returns');
    revalidatePath(`/admin/orders/${input.orderId}`);
    return { success: true };
  } catch (error) {
    return toActionError(error);
  }
}

export async function processOpsReturn(returnId: string, orderId: string) {
  try {
    await processReturn(getRepositories(), await getDomainActor(), returnId, orderId);
    revalidatePath('/admin/returns');
    revalidatePath(`/admin/orders/${orderId}`);
    return { success: true };
  } catch (error) {
    return toActionError(error);
  }
}

export async function updateOpsCustomerStatus(id: string, status: UserStatus) {
  try {
    const actor = await getDomainActor();
    if (!canManageCustomers(actor)) throw new DomainError('forbidden');
    await getRepositories().profiles.update(id, { status });
    revalidatePath('/admin/customers');
    revalidatePath(`/admin/customers/${id}`);
    return { success: true };
  } catch (error) {
    return toActionError(error);
  }
}

export async function uploadOpsProductImage(productId: string, formData: FormData) {
  try {
    const file = formData.get('file');
    if (!(file instanceof File)) throw new DomainError('validation');
    const url = await uploadProductImage(file, productId);
    const repos = getRepositories();
    const actor = await getDomainActor();
    const product = await repos.catalog.getProductById(productId);
    if (!product) throw new DomainError('notFound');
    await saveAdminProduct(repos, actor, { ...product, images: [...(product.images || []), url] });
    revalidatePath(`/admin/products/${productId}/edit`);
    return { success: true, url };
  } catch (error) {
    return toActionError(error);
  }
}

export async function removeOpsProductImage(productId: string, url: string) {
  try {
    const repos = getRepositories();
    const actor = await getDomainActor();
    const product = await repos.catalog.getProductById(productId);
    if (!product) throw new DomainError('notFound');
    await saveAdminProduct(repos, actor, { ...product, images: (product.images || []).filter((item) => item !== url) });
    await removeStorageObject('product-images', url);
    revalidatePath(`/admin/products/${productId}/edit`);
    return { success: true };
  } catch (error) {
    return toActionError(error);
  }
}

export async function reorderOpsProductImages(productId: string, images: string[]) {
  try {
    const repos = getRepositories();
    const actor = await getDomainActor();
    const product = await repos.catalog.getProductById(productId);
    if (!product) throw new DomainError('notFound');
    await saveAdminProduct(repos, actor, { ...product, images });
    revalidatePath(`/admin/products/${productId}/edit`);
    return { success: true };
  } catch (error) {
    return toActionError(error);
  }
}

export async function uploadOpsDeliveryProof(taskId: string, formData: FormData) {
  try {
    const file = formData.get('file');
    const notes = String(formData.get('notes') || '') || undefined;
    if (!(file instanceof File)) throw new DomainError('validation');
    const url = await uploadDeliveryProof(file, taskId);
    await attachDeliveryProof(getRepositories(), await getDomainActor(), { taskId, urls: [url], notes });
    revalidatePath(`/agent/tasks/${taskId}`);
    revalidatePath('/admin/delivery');
    return { success: true };
  } catch (error) {
    return toActionError(error);
  }
}

export async function toggleOpsProductActive(productId: string, isActive: boolean) {
  try {
    const repos = getRepositories();
    const actor = await getDomainActor();
    const product = await repos.catalog.getProductById(productId);
    if (!product) throw new DomainError('notFound');
    await saveAdminProduct(repos, actor, { ...product, is_active: isActive });
    revalidatePath('/admin/products');
    return { success: true };
  } catch (error) {
    return toActionError(error);
  }
}

export type { OrderStatus, OfferingType };
