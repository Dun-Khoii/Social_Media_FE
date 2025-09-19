import api from "./axios";

export interface CreateCheckoutSessionData {
  adsId: string;
  amount: number; // amount in cents for Stripe, VND for MoMo
  paymentMethod?: "stripe" | "momo";
}

export interface PaymentHistoryParams {
  page?: number;
  limit?: number;
  status?: "pending" | "paid" | "failed" | "canceled";
}

// Payment operations
export async function createCheckoutSession(data: CreateCheckoutSessionData) {
  return api.post("/payment/checkout", data);
}

export const handlePaymentCancel = async (data: {
  ads_id: string;
  method?: string;
}) => {
  return await api.post("/payment/cancel", data);
};

export async function verifyPaymentSuccess(
  sessionId?: string,
  orderId?: string,
  method?: string
) {
  const params = new URLSearchParams();
  if (sessionId) params.append("session_id", sessionId);
  if (orderId) params.append("order_id", orderId);
  if (method) params.append("method", method);

  const queryString = params.toString();
  const url = queryString
    ? `/payment/verify-success?${queryString}`
    : "/payment/verify-success";

  return api.get(url);
}

export async function getPaymentHistory(params: PaymentHistoryParams = {}) {
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append("page", params.page.toString());
  if (params.limit) queryParams.append("limit", params.limit.toString());
  if (params.status) queryParams.append("status", params.status);

  const queryString = queryParams.toString();
  const url = queryString
    ? `/payment/history?${queryString}`
    : "/payment/history";

  return api.get(url);
}

// Helper functions for payment operations
export const paymentHelpers = {
  // Convert dollars to cents (for Stripe)
  dollarsToCents: (dollars: number): number => {
    return Math.round(dollars * 100);
  },

  // Convert cents to dollars (for Stripe)
  centsToDollars: (cents: number): number => {
    return cents / 100;
  },

  // Convert USD to VND (approximate rate for MoMo)
  usdToVnd: (usd: number, rate: number = 24000): number => {
    return Math.round(usd * rate);
  },

  // Convert VND to USD
  vndToUsd: (vnd: number, rate: number = 24000): number => {
    return vnd / rate;
  },

  // Format payment amount for display
  formatPaymentAmount: (amount: number, currency: string = "USD"): string => {
    if (currency === "VND") {
      return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
      }).format(amount);
    } else {
      const dollars = amount / 100;
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency,
      }).format(dollars);
    }
  },

  // Redirect to checkout 
  redirectToCheckout: (checkoutUrl: string): void => {
    window.location.href = checkoutUrl;
  },
};
