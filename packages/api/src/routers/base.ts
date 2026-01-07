import { oc } from "@orpc/contract";

export const authorizedContractBase = oc
  .errors({
    UNAUTHORIZED: {
      message: "User is not authorized"
    }
  })