import { CombinedGraphQLErrors } from "@apollo/client";
import { describe, expect, it } from "vitest";
import { fieldErrors, isUnauthenticated, NETWORK_ERROR } from "./graphQLErrors";

const gqlError = (errors: object[]) =>
  new CombinedGraphQLErrors({ errors: errors as never, data: null });

describe("fieldErrors", () => {
  it("returns the field errors of the API", () => {
    const err = gqlError([
      {
        message: "invalid",
        extensions: {
          code: "BAD_USER_INPUT",
          errors: { email: "Adresse e-mail invalide" },
        },
      },
    ]);
    expect(fieldErrors(err)).toEqual({ email: "Adresse e-mail invalide" });
  });

  it("falls back to the message, or a network error", () => {
    expect(fieldErrors(gqlError([{ message: "Trop de tentatives" }]))).toEqual({
      general: "Trop de tentatives",
    });
    expect(fieldErrors(new Error("Failed to fetch"))).toEqual({
      general: NETWORK_ERROR,
    });
  });

  it("detects an expired session", () => {
    expect(
      isUnauthenticated(
        gqlError([{ message: "x", extensions: { code: "UNAUTHENTICATED" } }])
      )
    ).toBe(true);
    expect(isUnauthenticated(new Error("x"))).toBe(false);
  });
});
