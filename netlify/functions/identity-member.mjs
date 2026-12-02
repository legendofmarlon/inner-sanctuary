// Assigns every new signup the `member` role for future role-gated content.
export default {
  userSignup(event) {
    return {
      user: {
        ...event.user,
        appMetadata: {
          ...event.user.appMetadata,
          roles: ["member"],
        },
      },
    };
  },
};
