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

export const LOGIN_USER = gql`
  mutation login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      ${USER_FIELDS}
    }
  }
`;

export const REGISTER_USER = gql`
  mutation register($email: String!, $password: String!, $firstname: String!) {
    register(
      registerInput: {
        email: $email
        password: $password
        firstname: $firstname
      }
    ) {
      ${USER_FIELDS}
    }
  }
`;

export const RECOVER_USER = gql`
  mutation recoverUser($email: String!) {
    recoverUser(email: $email) {
      success
      message
    }
  }
`;

export const UPDATE_USER_PASSWORD = gql`
  mutation updateUserPassword(
    $email: String!
    $code: String!
    $password: String!
    $confirmPassword: String!
  ) {
    updateUserPassword(
      email: $email
      code: $code
      password: $password
      confirmPassword: $confirmPassword
    ) {
      ${USER_FIELDS}
    }
  }
`;
