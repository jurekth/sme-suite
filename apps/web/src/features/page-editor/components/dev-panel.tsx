import { Button } from "@/components/ui/button";
import { useEditorStore } from "../lib/store";
import type { CNode } from "../lib/types";
import { client } from "@/utils/orpc";

export const DevPanel = () => {
    const { selectedNodeId, pageTree, updateNodeProps, addNode } = useEditorStore();

    //const privateData = useQuery(orpc.privateData.queryOptions());

    if (!pageTree) return <p>empty tree</p>

    return <div className="min-w-64 p-2 h-full flex flex-col">
        <p>Dev Panel</p>
        <div className="pt-4">
            <DevTreeNode node={pageTree} />
        </div>
        <div className="flex flex-col h-full justify-end">        <Button variant={"outline"} onClick={async () => alert(await client.site.getAll())}>Get All Sites Test</Button>
        </div>
    </div>
}

const DevTreeNode = ({ node }: { node: CNode }) => {
    return <div className="pl-4">
        <p>{node.id}</p>
        {node.children?.map((childNode) => {
            return <DevTreeNode node={childNode}></DevTreeNode>
        })}
    </div>
}