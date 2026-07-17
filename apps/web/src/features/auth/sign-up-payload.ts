interface SignUpValues {
  email: string;
  password: string;
  name: string;
}

export function createSignUpPayload(values: SignUpValues, appOrigin: string) {
  return {
    ...values,
    callbackURL: new URL("/projects", appOrigin).toString(),
  };
}
