import { describe, expect, it } from "bun:test";

import { createSignUpPayload } from "./sign-up-payload";

describe("createSignUpPayload", () => {
  it("redirects email verification links to the authenticated app", () => {
    expect(
      createSignUpPayload(
        {
          email: "owner@example.com",
          password: "password123",
          name: "Site Owner",
        },
        "https://app.example.com",
      ),
    ).toEqual({
      email: "owner@example.com",
      password: "password123",
      name: "Site Owner",
      callbackURL: "https://app.example.com/projects",
    });
  });
});
