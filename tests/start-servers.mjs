import { createServer, preview } from "vite";

// Keep the two servers in the test process for dependable teardown on Windows.
export default async function startServers() {
  const production = await preview({
    preview: { host: "127.0.0.1", port: 4173, strictPort: true },
  });
  const form = await createServer({
    server: { host: "127.0.0.1", port: 3001, strictPort: true },
    define: {
      "import.meta.env.VITE_WEB3FORMS_KEY": JSON.stringify(
        "00000000-0000-0000-0000-000000000000",
      ),
    },
  });
  try {
    await form.listen();
  } catch (error) {
    await production.close();
    await form.close();
    throw error;
  }
  return async () => {
    await Promise.all([production.close(), form.close()]);
  };
}
