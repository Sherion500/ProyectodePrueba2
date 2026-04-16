export interface User {
  id: string;
  email: string;
  name: string;
  orgId: string;
  orgName?: string;
  orgSlug?: string;
  createdAt?: string;
}

export interface Product {
  id: string;
  orgId?: string;
  title?: string;
  category?: string;
  price?: string;
  priceCash?: string;
  priceCredit?: string;
  description?: string;
  image?: string;
  ram?: string;
  rom?: string;
  processor?: string;
  camera?: string;
  battery?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface QuickReply {
  id: string;
  orgId?: string;
  userId?: string;
  title: string;
  text: string;
  isGlobal: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface VpsImage {
  url: string;
  name: string;
  size?: number;
}

export interface DashboardStats {
  totalProducts: number;
  totalUsers: number;
  totalReplies: number;
  totalImages: number;
}
