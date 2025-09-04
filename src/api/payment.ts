import api from "./axios";

export interface CreateCheckoutSessionData {
  adsId: string;
  amount: number; // amount in cents
}

export interface PaymentHistoryParams {
  page?: number;
  limit?: number;
  status?: "pending" | "paid" | "failed" | "canceled";
}

// Payment operations
export async function createCheckoutSession(data: CreateCheckoutSessionData) {
  return api.post("/payment/create-checkout-session", data);
}

export async function verifyPaymentSuccess(sessionId: string) {
  return api.get(`/payment/verify-success?session_id=${sessionId}`);
}

export async function getPaymentHistory(params: PaymentHistoryParams = {}) {
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append("page", params.page.toString());
  if (params.limit) queryParams.append("limit", params.limit.toString());
  if (params.status) queryParams.append("status", params.status);

  const queryString = queryParams.toString();
  const url = queryString ? `/payment/history?${queryString}` : "/payment/history";
  
  return api.get(url);
}

// Helper functions for payment operations
export const paymentHelpers = {
  // Convert dollars to cents
  dollarsToCents: (dollars: number): number => {
    return Math.round(dollars * 100);
  },

  // Convert cents to dollars
  centsToDollars: (cents: number): number => {
    return cents / 100;
  },

  // Format payment amount for display
  formatPaymentAmount: (cents: number, currency: string = "USD"): string => {
    const dollars = cents / 100;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
    }).format(dollars);
  },

  // Redirect to Stripe checkout
  redirectToCheckout: (checkoutUrl: string): void => {
    window.location.href = checkoutUrl;
  },

  // Get payment status color for UI
  getPaymentStatusColor: (status: string): string => {
    switch (status) {
      case "paid":
        return "green";
      case "pending":
        return "orange";
      case "failed":
        return "red";
      case "canceled":
        return "gray";
      default:
        return "blue";
    }
  },

  // Get payment status text
  getPaymentStatusText: (status: string): string => {
    switch (status) {
      case "paid":
        return "Paid";
      case "pending":
        return "Pending";
      case "failed":
        return "Failed";
      case "canceled":
        return "Canceled";
      default:
        return "Unknown";
    }
  },
};