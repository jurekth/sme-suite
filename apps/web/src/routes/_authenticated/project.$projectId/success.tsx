import { createFileRoute, Link } from '@tanstack/react-router'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle2 } from "lucide-react"
import { useQueryClient } from "@tanstack/react-query"

export const Route = createFileRoute('/_authenticated/project/$projectId/success')({
  component: ProjectSuccessPage,
})

function ProjectSuccessPage() {
  const { projectId } = Route.useParams()
  const queryClient = useQueryClient()
  queryClient.invalidateQueries({ queryKey: ["stripe", "subscription"] })
  queryClient.invalidateQueries({ queryKey: ["subscription", "list"] })

  return (
    <div className="flex items-center justify-center min-h-screen bg-muted/40 p-4">
      <Card className="w-full max-w-md shadow-lg border-green-200">
        <CardHeader className="text-center pb-2">
          <div className="flex justify-center mb-6">
            <div className="h-20 w-20 bg-green-100 rounded-full flex items-center justify-center animate-in zoom-in duration-500">
              <CheckCircle2 className="h-12 w-12 text-green-600" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight">Payment Successful!</CardTitle>
          <CardDescription className="text-base mt-3">
            Thank you for subscribing. Your account has been upgraded and your premium features are now unlocked.
          </CardDescription>
        </CardHeader>

        <CardContent className="text-center text-sm text-muted-foreground pt-4">
          <p>Your subscription is now active.</p>
        </CardContent>

        <CardFooter className="pt-6">
          <Button asChild className="w-full text-lg h-12" size="lg">
            <Link to="/project/$projectId" params={{ projectId }}>
              Return to Dashboard
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
