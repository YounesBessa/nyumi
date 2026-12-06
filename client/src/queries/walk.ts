import gql from "graphql-tag";

export const GET_WALKS = gql`
  query getAllWalk($days: Int) {
    getAllWalk(days: $days) {
      amount
      createdAt
    }
  }
`;

export const ADD_WALK = gql`
  mutation addWalk($amount: Int!) {
    addWalk(amount: $amount)
  }
`;
