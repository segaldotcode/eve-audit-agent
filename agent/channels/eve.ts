import { eveChannel } from "eve/channels/eve";
import { httpBasic, localDev, vercelOidc } from "eve/channels/auth";

export default eveChannel({
  auth: [
    // Lets the eve TUI and your Vercel deployments reach the deployed agent.
    vercelOidc(),
    // Open on localhost for `eve dev` and the REPL; ignored in production.
    localDev(),
    // Operator access in production: approve/deny a pending send_alert, or
    // stream a session, with these credentials.
    httpBasic({
      username: process.env.ROUTE_AUTH_BASIC_USERNAME!,
      password: process.env.ROUTE_AUTH_BASIC_PASSWORD!,
    }),
  ],
});
