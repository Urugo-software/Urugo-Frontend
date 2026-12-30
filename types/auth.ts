export type AuthRole =
  | "SUPER_ADMIN"
  | "BUSINESS"
  | "DEVELOPER"
  | "AGENT"
  | "LANDLORD"
  | "RENTER"
  | "HOME_SEEKER";

export type LandlordPlan = "LISTING_ONLY" | "MANAGED_PLAN";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phoneNumber: string | null;
  image?: string | null;
  role: AuthRole;
  roles: AuthRole[];
  isSuperAdmin?: boolean;
  staffRoles?: string[];
  permissions?: string[];
  emailVerified: boolean;
  selectedLandlordPlan: LandlordPlan | null;
  mustChangePassword: boolean;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  user?: AuthUser;
  role?: AuthRole;
  data?: { user?: AuthUser };
}
