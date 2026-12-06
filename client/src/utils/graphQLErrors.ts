import { CombinedGraphQLErrors, ErrorLike } from "@apollo/client";
import type { GraphQLFormattedError } from "graphql";

/** GraphQL errors returned by the API (empty for network errors). */
const graphQLErrors = (
  error: ErrorLike
): ReadonlyArray<GraphQLFormattedError & { extensions?: any }> =>
  CombinedGraphQLErrors.is(error) ? error.errors : [];

export const NETWORK_ERROR =
  "Impossible de joindre le serveur. Vérifie ta connexion et réessaie.";

/**
 * Field errors of a failed request: `{ field: message }` from the API's
 * `extensions.errors`, or `{ general: message }` for other errors.
 */
export const fieldErrors = (error: ErrorLike): Record<string, string> => {
  const [first] = graphQLErrors(error);
  if (!first) return { general: NETWORK_ERROR };
  const errors = first.extensions?.errors as Record<string, string> | undefined;
  if (errors && Object.keys(errors).length > 0) return errors;
  return { general: first.message };
};

/** True when the API rejected the token (expired, deleted account...). */
export const isUnauthenticated = (error: ErrorLike): boolean =>
  graphQLErrors(error).some((e) => e.extensions?.code === "UNAUTHENTICATED");

export default graphQLErrors;
