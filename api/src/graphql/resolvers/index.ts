import usersResolvers from "./users";
import statisticsResolvers from "./statistics";

export default {
  Query: {
    ...usersResolvers.Query,
    ...statisticsResolvers.Query,
  },
  Mutation: {
    ...usersResolvers.Mutation,
    ...statisticsResolvers.Mutation,
  },
};
