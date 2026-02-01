import { projectContract } from "./project";
import { pageContract } from "./page";
import { authorizedContractBase } from "./base";
import { analyticsContract } from "./analytics";
import { mediaContract } from "./media";

export const appContract = {
  project: projectContract,
  page: pageContract,
  analytics: analyticsContract,
  media: mediaContract,
};

export { authorizedContractBase }
