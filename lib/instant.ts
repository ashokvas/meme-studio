import { init, id } from "@instantdb/react";
import { schema } from "./schema";

const APP_ID = "54d2efba-f326-4a37-af50-b47a80204f0b";

export const db = init({
  appId: APP_ID,
  schema,
});

export { id };

