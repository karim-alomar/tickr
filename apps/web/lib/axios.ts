import { clientEnv } from "@/config/env/client";
import { RequestError } from "@/lib/request-error";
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

axios.interceptors.response.use(undefined, (error: unknown) => {
  const response = Axios.isAxiosError<Partial<ApiErrorResponse>>(error)
    ? error.response
    : undefined;
  return Promise.reject(
    new RequestError(
      response?.data?.message?.error.title ?? "",
      response?.status,
      error,
    ),
  );
});

export async function caller<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await axios.request<ApiResponse<T>>(config);
  return response.data.data;
}
