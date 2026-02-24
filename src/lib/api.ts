const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });
  if (!res.ok) {
    throw new Error(`API Error: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

export const api = {
  // Packages
  getPackages: () => fetchApi<any[]>("/api/db/packages"),

  // Quotes
  getQuotes: () => fetchApi<any[]>("/api/db/quotes"),
  createQuote: (data: any) => fetchApi<any>("/api/db/quotes", { method: "POST", body: JSON.stringify(data) }),
  calculateQuote: (data: any) => fetchApi<any>("/api/quotes/calculate", { method: "POST", body: JSON.stringify(data) }),
  validateQuote: (data: any) => fetchApi<any>("/api/quotes/validate", { method: "POST", body: JSON.stringify(data) }),
  generatePdf: (data: any) => fetchApi<Blob>("/api/quotes/pdf", { method: "POST", body: JSON.stringify(data) }),

  // Guides
  getGuides: () => fetchApi<any[]>("/api/db/guides"),

  // Assignments
  getAssignments: () => fetchApi<any[]>("/api/db/assignments"),
  recommendGuides: (data: any) => fetchApi<any>("/api/assignments/recommend", { method: "POST", body: JSON.stringify(data) }),

  // Settlements
  getSettlements: () => fetchApi<any[]>("/api/db/settlements"),
  createSettlement: (data: any) => fetchApi<any>("/api/db/settlements", { method: "POST", body: JSON.stringify(data) }),
  calculateSettlement: (data: any) => fetchApi<any>("/api/settlements/calculate", { method: "POST", body: JSON.stringify(data) }),

  // Exchange Rates
  getExchangeRates: () => fetchApi<any[]>("/api/db/exchange-rates"),

  // Dashboard
  getDashboardStats: () => fetchApi<any>("/api/db/dashboard-stats"),

  // Reports
  getPnl: (params?: Record<string, string>) => {
    const query = params ? "?" + new URLSearchParams(params).toString() : "";
    return fetchApi<any>(`/api/reports/pnl${query}`);
  },

  // Health
  health: () => fetchApi<any>("/health"),
};
