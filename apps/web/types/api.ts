export type ApiResponse<T> = { data: T };

export type ApiErrorResponse = {
  message: { error: { title: string } };
};
