// src/types/errors.ts
export interface ApiError {
  message: string;
  response?: {
    status?: number;
    data?: unknown;
  };
}

export interface DjangoValidationError {
  non_field_errors?: string[];
  [key: string]: string[] | string | undefined;
}
