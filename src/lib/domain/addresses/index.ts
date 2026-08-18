import type { DomainActor } from '@/lib/domain/authz';
import { isStaffOps, requireActor } from '@/lib/domain/authz';
import { DomainError } from '@/lib/domain/errors';
import type { Repositories } from '@/lib/domain/ports';
import type { DeliveryAddress } from '@/types/database';

export interface AddressInput {
  label?: string;
  city?: string;
  district?: string;
  street?: string;
  buildingNumber?: string;
  additionalInformation?: string;
  latitude?: number | null;
  longitude?: number | null;
}

export async function listCustomerAddresses(repos: Repositories, actor: DomainActor) {
  const profile = requireActor(actor);
  return repos.addresses.listByCustomer(profile.id);
}

export async function createCustomerAddress(
  repos: Repositories,
  actor: DomainActor,
  input: AddressInput
): Promise<DeliveryAddress> {
  const profile = requireActor(actor);
  return repos.addresses.create({
    customer_id: profile.id,
    label: input.label || null,
    city: input.city || null,
    district: input.district || null,
    street: input.street || null,
    building_number: input.buildingNumber || null,
    additional_information: input.additionalInformation || null,
    latitude: input.latitude ?? null,
    longitude: input.longitude ?? null,
  });
}

export async function updateCustomerAddress(
  repos: Repositories,
  actor: DomainActor,
  addressId: string,
  input: AddressInput
): Promise<DeliveryAddress> {
  const profile = requireActor(actor);
  const existing = await repos.addresses.getById(addressId);
  if (!existing) throw new DomainError('notFound');
  if (existing.customer_id !== profile.id && !isStaffOps(profile)) {
    throw new DomainError('forbidden');
  }
  return repos.addresses.update(addressId, {
    label: input.label ?? existing.label,
    city: input.city ?? existing.city,
    district: input.district ?? existing.district,
    street: input.street ?? existing.street,
    building_number: input.buildingNumber ?? existing.building_number,
    additional_information: input.additionalInformation ?? existing.additional_information,
    latitude: input.latitude ?? existing.latitude,
    longitude: input.longitude ?? existing.longitude,
  });
}
