import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { bearer, createTestContext, registerAdmin, resetData, type TestContext } from "./helpers.js";

let ctx: TestContext;
let admin: Awaited<ReturnType<typeof registerAdmin>>;

beforeAll(async () => {
  ctx = await createTestContext();
  await resetData(ctx.db);
  admin = await registerAdmin(ctx);
});
afterAll(() => ctx.close());

describe("ответы API не оседают в кэше nginx", () => {
  it.each(["/server/health", "/server/certificates/getall", "/server/certificates", "/server/refresh", "/server/nope"])(
    "%s",
    async (path) => {
      const res = await request(ctx.app).get(path).set(bearer(admin.accessToken));
      expect(res.headers["cache-control"]).toContain("no-store");
      expect(res.headers["x-accel-expires"]).toBe("0");
    },
  );
});
