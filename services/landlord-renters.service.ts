import {
  getLandlordRenter,
  getLandlordRenters,
  type LandlordRenterListParams,
} from "@/api/landlord-renters.api";
import {
  mapLandlordRenter,
  mapLandlordRentersPage,
} from "@/mappers/landlord-renter.mapper";

export const landlordRenterKeys = {
  all: ["landlord-renters"] as const,
  lists: () => [...landlordRenterKeys.all, "list"] as const,
  list: (params: LandlordRenterListParams) =>
    [...landlordRenterKeys.lists(), params] as const,
  details: () => [...landlordRenterKeys.all, "detail"] as const,
  detail: (renterId: string) =>
    [...landlordRenterKeys.details(), renterId] as const,
};

export async function listLandlordRenters(params: LandlordRenterListParams) {
  return mapLandlordRentersPage(await getLandlordRenters(params));
}

export async function getLandlordRenterDetails(renterId: string) {
  return mapLandlordRenter(await getLandlordRenter(renterId));
}
