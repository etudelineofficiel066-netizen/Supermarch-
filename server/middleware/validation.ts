import { Request, Response, NextFunction } from "express";
import { z } from "zod";

export function validateBody<T>(schema: z.ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = schema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({
          message: "Validation error",
          errors: result.error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message
          }))
        });
      }
      
      req.body = result.data;
      next();
    } catch (error) {
      return res.status(400).json({
        message: "Invalid request body",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  };
}

export function validateQuery<T>(schema: z.ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = schema.safeParse(req.query);
      if (!result.success) {
        return res.status(400).json({
          message: "Invalid query parameters",
          errors: result.error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message
          }))
        });
      }
      
      req.query = result.data as any;
      next();
    } catch (error) {
      return res.status(400).json({
        message: "Invalid query parameters",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  };
}

export function validateParams<T>(schema: z.ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = schema.safeParse(req.params);
      if (!result.success) {
        return res.status(400).json({
          message: "Invalid route parameters",
          errors: result.error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message
          }))
        });
      }
      
      req.params = result.data as any;
      next();
    } catch (error) {
      return res.status(400).json({
        message: "Invalid route parameters",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  };
}