// Plain SDL string (Apollo Server 4+ no longer ships `gql`)

export default `#graphql
  type UserGoals {
    step: Int
    smoke: Int
  }
  type StatisticWalk {
    amount: Int!
    createdAt: String!
  }
  type StatisticSmoke {
    createdAt: String!
  }
  type Success {
    success: Boolean!
  }
  type User {
    id: ID!
    email: String!
    token: String!
    firstname: String!
    createdAt: String!
    goals: UserGoals!
  }
  input GoalsInput {
    step: String!
    smoke: String!
  }
  input RegisterInput {
    email: String!
    password: String!
    firstname: String!
  }
  type Query {
    #User
    getCurrentUser: User

    #Statistic
    getAllSmoke: [StatisticSmoke]
    getAllWalk: [StatisticWalk]
  }
  type Mutation {
    #User
    register(registerInput: RegisterInput): User!
    login(email: String!, password: String!): User!

    updateUser(firstname: String): User!
    deleteUser: Boolean

    updateUserGoals(goals: GoalsInput): User!

    recoverUser(email: String!): Success!
    updateUserPassword(
      email: String!
      code: String!
      password: String!
      confirmPassword: String!
    ): User!

    #Statistic
    addSmoke: Int!
    addWalk(amount: Int!): Int!
  }
`;
