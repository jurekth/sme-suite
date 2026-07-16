import { projectContract } from "./project";
import { projectMemberContract } from "./project-member";
import { pageContract } from "./page";
import { authorizedContractBase } from "./base";
import { analyticsContract } from "./analytics";
import { mediaContract } from "./media";
import { blogContract } from "./blog";
import { siteLayoutContract } from "./site-layout";
import { formContract } from "./form";

export const appContract = {
  project: projectContract,
  projectMember: projectMemberContract,
  page: pageContract,
  siteLayout: siteLayoutContract,
  analytics: analyticsContract,
  media: mediaContract,
  blog: blogContract,
  form: formContract,
};

export { authorizedContractBase }
