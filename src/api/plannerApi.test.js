import { afterEach, describe, expect, it, vi } from "vitest";
import { plannerApi } from "./plannerApi";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("plannerApi", () => {
  it("sends credentialed JSON requests to namespaced API routes", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: 1, name: "April Lindie" }),
    });

    const result = await plannerApi.login({
      email: "april@example.com",
      password: "password123",
    });

    expect(result.name).toBe("April Lindie");
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/login",
      expect.objectContaining({
        method: "POST",
        credentials: "include",
        headers: expect.objectContaining({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          email: "april@example.com",
          password: "password123",
        }),
      }),
    );
  });

  it("surfaces backend validation messages", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ error: "Assignment title is required." }),
    });

    await expect(plannerApi.createAssignment({ title: "" })).rejects.toThrow(
      "Assignment title is required.",
    );
  });
});
