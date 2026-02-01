import { todoContract } from "./todo";
import { oc } from "@orpc/contract";
import z from "zod";
import { userSchema } from "../schema";
import { projectContract } from "./project";
import { pageContract } from "./page";
import { authorizedContractBase } from "./base";
import { analyticsContract } from "./analytics";
import { mediaContract } from "./media";
import { formContract } from "./form";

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
  privateData: privateDataContract,
  healthCheck: healthCheckContract,
  todo: todoContract,
  project: projectContract,
  page: pageContract,
  analytics: analyticsContract,
  media: mediaContract,
  form: formContract
};

export { authorizedContractBase }
