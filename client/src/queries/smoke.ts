import gql from "graphql-tag";

export const GET_SMOKES = gql`
  query getAllSmoke($days: Int) {
    getAllSmoke(days: $days) {
      createdAt
    }
  }
`;

export const ADD_SMOKE = gql`
  mutation addSmoke {
    addSmoke
  }
`;
