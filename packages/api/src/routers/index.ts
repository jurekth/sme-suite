import { todoContract } from "./todo";
import { oc } from "@orpc/contract";
import z from "zod";

const authorizedContractBase = oc
  .errors({
    UNAUTHORIZED: {
      message: "User is not authorized / authenticated."
    }
  })

const healthCheckContract = oc
  .input(z.void())
  .output(z.string())

const privateDataContract = authorizedContractBase
  .input(z.void())
  .output(z.object({
    message: z.string(),
    user: z.object()
  }))

export const appContract = {
  /*healthCheck: publicProcedure.handler(() => {
    return "OK";
  }),
  privateData: protectedProcedure.handler(({ context }) => {
    return {
      message: "This is private",
      user: context.session?.user,
    };
  }),*/
  privateData: privateDataContract,
  healthCheck: healthCheckContract,
  todo: todoContract,
};


//export type AppRouter = typeof appRouter;
//export type AppRouterClient = RouterClient<typeof appRouter>;
