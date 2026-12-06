import { GraphQLError } from "graphql";

// Apollo Server 4+ removed the error classes of Apollo Server 3. These helpers keep
// the same messages and `extensions` (code + extra fields) the clients already handle.

export class AuthenticationError extends GraphQLError {
  constructor(message: string) {
    super(message, { extensions: { code: "UNAUTHENTICATED" } });
  }
}

export class UserInputError extends GraphQLError {
  constructor(message: string, extensions: Record<string, unknown> = {}) {
    super(message, { extensions: { ...extensions, code: "BAD_USER_INPUT" } });
  }
}
