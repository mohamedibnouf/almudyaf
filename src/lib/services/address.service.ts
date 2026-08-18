import { getDomainActor, getRepositories } from '@/lib/domain/context';
import { createCustomerAddress, listCustomerAddresses, updateCustomerAddress } from '@/lib/domain/addresses';
import type { AddressInput } from '@/lib/domain/addresses';

export async function getDeliveryAddress(id: string) {
  return getRepositories().addresses.getById(id);
}

export async function listMyAddresses() {
  return listCustomerAddresses(getRepositories(), await getDomainActor());
}

export async function saveMyAddress(input: AddressInput) {
  return createCustomerAddress(getRepositories(), await getDomainActor(), input);
}

export async function updateMyAddress(addressId: string, input: AddressInput) {
  return updateCustomerAddress(getRepositories(), await getDomainActor(), addressId, input);
}
