import { projectContract } from "./project";
import { pageContract } from "./page";
import { authorizedContractBase } from "./base";
import { analyticsContract } from "./analytics";
import { mediaContract } from "./media";
import { blogContract } from "./blog";
import { siteLayoutContract } from "./site-layout";
import { formContract } from "./form";
import { assistantContract } from "./assistant";

export const appContract = {
  project: projectContract,
  page: pageContract,
  siteLayout: siteLayoutContract,
  analytics: analyticsContract,
  media: mediaContract,
  blog: blogContract,
  form: formContract,
  assistant: assistantContract,
};

export { authorizedContractBase }
