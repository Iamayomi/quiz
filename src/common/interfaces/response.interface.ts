export interface response<T> {
  success: boolean;
  data?: T;
  message?: string;
  statusCode?: number;
  error?: { code: string; message: string; details?: any };
}
