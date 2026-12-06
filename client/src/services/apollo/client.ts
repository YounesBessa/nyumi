import {
  ApolloClient,
  ApolloLink,
  HttpLink,
  InMemoryCache,
} from "@apollo/client";
import { SetContextLink } from "@apollo/client/link/context";

// Base URL of the API, read at build time (the client appends /graphql).
const uri =
  (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "") +
  "/graphql";

const httpLink = new HttpLink({ uri });

const authLink = new SetContextLink(() => {
  const token = localStorage.getItem("jwtToken");
  return {
    headers: token ? { Authorization: `Mskn ${token}` } : {},
  };
});

export const client = new ApolloClient({
  link: ApolloLink.from([authLink, httpLink]),
  cache: new InMemoryCache(),
});
