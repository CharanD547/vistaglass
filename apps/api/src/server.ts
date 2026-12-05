import { createApp } from "./app.js";

const port = Number(process.env.PORT ?? 4000);
const app = createApp();

app.listen(port, "127.0.0.1", () => {
  console.log(`[vistaglass-api] listening on http://127.0.0.1:${port}`);
});
