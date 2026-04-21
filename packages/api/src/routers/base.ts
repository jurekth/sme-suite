import { oc } from "@orpc/contract";

export const authorizedContractBase = oc
  .errors({
    UNAUTHORIZED: {
      message: "User is not authorized"
    },
    FORBIDDEN: {
      message: "User does not have access to this resource"
    }
  })
