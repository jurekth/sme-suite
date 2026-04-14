import { projectContract } from "./project";
import { pageContract } from "./page";
import { authorizedContractBase } from "./base";
import { analyticsContract } from "./analytics";
import { mediaContract } from "./media";
import { blogContract } from "./blog";
import { subscriptionContract } from "./subscription";

export const appContract = {
  project: projectContract,
  page: pageContract,
  analytics: analyticsContract,
  media: mediaContract,
  blog: blogContract,
  subscription: subscriptionContract,
};

export { authorizedContractBase }
