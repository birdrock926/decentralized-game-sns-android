import { NextResponse } from "next/server";

export type ApiSuccess<T> = {
  success: true;
  data: T;
};

export type ApiError = {
  success: false;
  error: string;
  code?: string;
};

export function jsonOk<T>(data: T, init?: ResponseInit) {
  const body: ApiSuccess<T> = { success: true, data };
  return NextResponse.json(body, { status: 200, ...init });
}

export function jsonError(
  message: string,
  options?: { status?: number; code?: string }
) {
  const body: ApiError = { success: false, error: message, code: options?.code };
  return NextResponse.json(body, { status: options?.status ?? 400 });
}
