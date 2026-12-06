import gql from "graphql-tag";

const USER_FIELDS = `
  id
  email
  token
  firstname
  goals {
    step
    smoke
  }
`;

export const GET_CURRENT_USER = gql`
  query getCurrentUser {
    getCurrentUser {
      ${USER_FIELDS}
    }
  }
`;

export const UPDATE_USER = gql`
  mutation updateUser($firstname: String!) {
    updateUser(firstname: $firstname) {
      ${USER_FIELDS}
    }
  }
`;

export const UPDATE_USER_GOALS = gql`
  mutation updateUserGoals($step: Int!, $smoke: Int!) {
    updateUserGoals(goals: { step: $step, smoke: $smoke }) {
      ${USER_FIELDS}
    }
  }
`;

export const DELETE_USER = gql`
  mutation deleteUser {
    deleteUser
  }
`;
