import { SiteWrapper } from '@/components/site-wrapper'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, Link, useRouteContext } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/sites')({
  component: RouteComponent,
})

function RouteComponent() {
  const { orpc } = Route.useRouteContext();

  const sites = useQuery(orpc.site.getAll.queryOptions());


  return <div className='flex flex-col gap-4 p-2'><h1>Sites</h1><div>{sites?.data?.map((site) => {
    return <div className='flex gap-2'><p>{site.name}</p><Link to={"/site/$siteId"} params={{ siteId: site.id?.toString() || "" }}>{site.id || "no id investigate this"}</Link></div>
  })}</div></div>
}
