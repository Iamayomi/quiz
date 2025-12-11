import { Request } from "express";

export interface BodyRequest extends Request {
  rawBody?: string;
}
