// @ts-expect-error OpenNext generates this worker module during the Cloudflare build.
import worker from "../.open-next/worker";

const scheduledWorker = {
  fetch: worker.fetch,
};

export default scheduledWorker;
