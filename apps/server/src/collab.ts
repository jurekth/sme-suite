import { Hocuspocus } from "@hocuspocus/server";

export const hocuspocus = new Hocuspocus({
    extensions: [
      
    ],
    async onAuthenticate({ context }) {
      // 6. Receive the context passed from onOpen below
      const { user, canWrite } = context;
      if (!user) throw new Error("Unauthorized");
      
      return {
        readOnly: !canWrite,
        user: {
          id: user.id,
          name: user.name,
          color: "#ff9900",
        },
      };
    },
  });