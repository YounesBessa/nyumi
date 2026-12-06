import { CombinedGraphQLErrors, ErrorLike } from "@apollo/client";
import type { GraphQLFormattedError } from "graphql";

/** GraphQL errors returned by the API (empty for network errors). */
const graphQLErrors = (
  error: ErrorLike
): ReadonlyArray<GraphQLFormattedError & { extensions?: any }> =>
  CombinedGraphQLErrors.is(error) ? error.errors : [];

export default graphQLErrors;
