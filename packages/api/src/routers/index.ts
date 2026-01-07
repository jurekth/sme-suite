import { todoContract } from "./todo";
import { oc } from "@orpc/contract";
import z from "zod";
import { userSchema } from "../schema";
import { siteContract } from "./sites";
import { authorizedContractBase } from "./base";



const healthCheckContract = oc
  .input(z.void())
  .output(z.string())

const privateDataContract = authorizedContractBase
  .input(z.void())
  .output(z.object({
    message: z.string(),
    user: userSchema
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
  site: siteContract
};


//export type AppRouter = typeof appRouter;
//export type AppRouterClient = RouterClient<typeof appRouter>;

export { authorizedContractBase }