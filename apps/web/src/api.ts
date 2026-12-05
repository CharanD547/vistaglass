import type {
  PackageDefinition,
  QuoteRequest,
  QuoteResult,
} from "@vistaglass/domain";

export interface CatalogResponse {
  pricingVersion: string;
  maxEventCapacity: number;
  missouriFbTaxRate: number;
  packages: PackageDefinition[];
}

export class ApiError extends Error {
  readonly code: string;
  readonly field?: string;

  constructor(message: string, code = "REQUEST_FAILED", field?: string) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.field = field;
  }
}

async function readJson<T>(response: Response): Promise<T> {
  const data = (await response.json()) as T & {
    error?: { code?: string; message?: string; field?: string };
  };

  if (!response.ok) {
    const error = data.error;
    throw new ApiError(
      error?.message ?? "The estate service could not complete that request.",
      error?.code,
      error?.field,
    );
  }

  return data;
}

export async function fetchCatalog(signal?: AbortSignal): Promise<CatalogResponse> {
  const response = await fetch("/api/catalog", {
    headers: { accept: "application/json" },
    signal,
  });
  return readJson<CatalogResponse>(response);
}

export async function fetchQuote(
  request: QuoteRequest,
  signal?: AbortSignal,
): Promise<QuoteResult> {
  const response = await fetch("/api/quotes", {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
    },
    body: JSON.stringify(request),
    signal,
  });
  const data = await readJson<{ quote: QuoteResult }>(response);
  return data.quote;
}
