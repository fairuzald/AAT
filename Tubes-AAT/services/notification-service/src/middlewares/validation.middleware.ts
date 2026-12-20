import { Hook } from "@hono/zod-openapi";
import { Env } from "hono";

export const validationHook: Hook<any, Env, any, any> = (result, c) => {
  if (!result.success) {
    throw result.error;
  }
};
