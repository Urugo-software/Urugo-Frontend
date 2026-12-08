import api from "@/lib/axios";

export type LandlordPaymentStatus =
  | "PENDING"
  | "PAID"
  | "OVERDUE"
  | "PARTIAL"
  | "FAILED"
  | "GRACE";

export type LandlordPaymentType =
  | "INITIAL_PAYMENT"
  | "MONTHLY_RENT"
  | "PENALTY"
  | "CUSTOMIZATION";

export interface LandlordPaymentDto {
  id: string;
  leaseId: string;
  renterId: string;
  landlordId: string;
  amount: number;
  paymentType: LandlordPaymentType;
  status: LandlordPaymentStatus;
  dueDate: string;
  paidDate: string | null;
  paymentMethod: string | null;
  transactionId: string | null;
  daysOverdue: number;
  penaltyAmount: number;
  receiptUrl: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  renter: {
    id: string;
    name: string;
    email: string;
    phoneNumber: string | null;
  };
  lease: {
    id: string;
    propertyId: string;
    monthlyRent: number;
    status: string;
    property: {
      id: string;
      title: string;
      address: string;
      propety_number: string;
    };
  };
}

export interface LandlordPaymentListDto {
  payments: LandlordPaymentDto[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface LandlordPaymentListParams {
  page?: number;
  limit?: number;
  leaseId?: string;
  status?: LandlordPaymentStatus;
  paymentType?: LandlordPaymentType;
}

export async function listLandlordPayments(
  params: LandlordPaymentListParams = {},
): Promise<LandlordPaymentListDto> {
  const response = await api.get<{ data: LandlordPaymentListDto }>(
    "/api/landlord/payments",
    { params },
  );
  return response.data.data;
}
