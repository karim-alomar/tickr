import { clientEnv } from "@/config/env/client";
import type { ApiErrorResponse, ApiResponse } from "@/types/api";
import Axios, { type AxiosRequestConfig } from "axios";

const axios = Axios.create({
  baseURL: clientEnv.NEXT_PUBLIC_API_URL,
  withCredentials: true,
  headers: { Accept: "application/json" },
});

axios.interceptors.request.use((config) => {
  config.headers.set("Accept-Language", document.documentElement.lang);
  return config;
});

export function getErrorStatus(error: unknown) {
  return Axios.isAxiosError(error) ? error.response?.status : undefined;
}

export function getErrorMessage(error: unknown) {
  return Axios.isAxiosError<Partial<ApiErrorResponse>>(error)
    ? error.response?.data?.message?.error.title
    : undefined;
}

export async function caller<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await axios.request<ApiResponse<T>>(config);
  return response.data.data;
}
