import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
    FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"
import { useForm } from "@tanstack/react-form"
import { toast } from "@/components/ui/toast"
import { Link, useNavigate } from "@tanstack/react-router"
import Loader from "@/components/loader"
import z from "zod"
import { Logo } from "@/components/logo"
import { Trans, useLingui } from "@lingui/react/macro"

export default function LoginForm({
    className,
    ...props
}: React.ComponentProps<"div">) {
    const { t } = useLingui();
    const { isPending } = authClient.useSession();

    const navigate = useNavigate({
        from: "/",
    });

    const form = useForm({
        defaultValues: {
            email: "",
            password: "",
        },
        onSubmit: async ({ value }) => {
            await authClient.signIn.email(
                {
                    email: value.email,
                    password: value.password,
                },
                {
                    onSuccess: () => {
                        navigate({
                            to: "/projects",
                        });
                        toast.success(t`Sign in successful`);
                    },
                    onError: (error) => {
                        toast.error(error.error.message || error.error.statusText);
                    },
                },
            );
        },
        validators: {
            onSubmit: z.object({
                email: z.email(t`Invalid email address`),
                password: z.string().min(1, t`Password cannot be empty`),
            }),
        },
    });

    if (isPending) {
        return <Loader />;
    }

    return (
        <div className={cn("flex flex-col gap-6", className)} {...props}>
            <Card variant="border">
                <CardHeader className="flex flex-col items-center">
                    <Logo className="mb-3 mt-3" />
                    <CardTitle className="text-xl"><Trans>Welcome back</Trans></CardTitle>
                    <CardDescription>
                        <Trans>Login with your Apple or Google account</Trans>
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <FieldGroup>
                        <Field>
                            <Button variant="secondary" type="button">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                    <path
                                        d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"
                                        fill="currentColor"
                                    />
                                </svg>
                                <Trans>Login with Apple</Trans>
                            </Button>
                            <Button variant="secondary" type="button">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                    <path
                                        d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                                        fill="currentColor"
                                    />
                                </svg>
                                <Trans>Login with Google</Trans>
                            </Button>
                        </Field>
                        <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
                            <Trans>Or continue with</Trans>
                        </FieldSeparator>
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                form.handleSubmit();
                            }}
                            className="space-y-4"
                        >
                            <form.Field name="email">
                                {(field) => (
                                    <div className="space-y-2">

                                        <FieldLabel htmlFor="email"><Trans>Email</Trans></FieldLabel>
                                        <Input
                                            id={field.name}
                                            name={field.name}
                                            variant="secondary"
                                            className="w-full"
                                            type="email"
                                            placeholder={t`m@example.com`}
                                            value={field.state.value}
                                            onBlur={field.handleBlur}
                                            onChange={(e) => field.handleChange(e.target.value)}
                                        />
                                        {field.state.meta.errors.map((error) => (
                                            <p key={error?.message} className="text-red-500">
                                                {error?.message}
                                            </p>
                                        ))}
                                    </div>
                                )}
                            </form.Field>

                            <form.Field name="password">
                                {(field) => (
                                    <div className="space-y-2">
                                        <div className="flex items-center">
                                            <FieldLabel htmlFor={field.name}><Trans>Password</Trans></FieldLabel>
                                            <Link
                                                to="/forgot-password"
                                                search={{ email: form.getFieldValue("email") || undefined }}
                                                className="ml-auto text-sm underline-offset-4 hover:underline"
                                            >
                                                <Trans>Forgot your password?</Trans>
                                            </Link>
                                        </div>
                                        <Input
                                            id={field.name}
                                            name={field.name}
                                            variant="secondary"
                                            placeholder="••••••"
                                            className="w-full"
                                            type="password"
                                            value={field.state.value}
                                            onBlur={field.handleBlur}
                                            onChange={(e) => field.handleChange(e.target.value)}
                                        />
                                        {field.state.meta.errors.map((error) => (
                                            <p key={error?.message} className="text-red-500">
                                                {error?.message}
                                            </p>
                                        ))}
                                    </div>
                                )}
                            </form.Field>


                            <form.Subscribe>
                                {(state) => (
                                    <Field>
                                        <Button
                                            type="submit"
                                            className="w-full"
                                            disabled={!state.canSubmit || state.isSubmitting}
                                        >
                                            {state.isSubmitting ? <Loader className="text-white"></Loader> : <Trans>Login</Trans>}
                                        </Button>
                                        <FieldDescription className="text-center">
                                            <Trans>Don&apos;t have an account? <Link to="/signup" className="underline hover:text-primary">Sign up</Link></Trans>
                                        </FieldDescription>
                                    </Field>
                                )}
                            </form.Subscribe>
                        </form>
                    </FieldGroup>
                </CardContent >
            </Card >
            <FieldDescription className="px-6 text-center">
                <Trans>By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}and <a href="#">Privacy Policy</a>.</Trans>
            </FieldDescription>
        </div >
    )
}
