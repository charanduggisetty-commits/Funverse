import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { POST as chatPost } from "@/app/api/chat/route";

describe("/api/chat — 3D Talking Fox safe backend", () => {
  it("returns a kid-friendly story reply from the built-in mock responder", async () => {
    const req = new NextRequest("http://localhost/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        origin: "http://localhost",
        host: "localhost",
      },
      body: JSON.stringify({ message: "Tell me a bedtime story!" }),
    });
    const res = await chatPost(req);
    expect(res.status).toBe(200);
    const data = (await res.json()) as { reply: string; safetyFlag: string; source: string };
    expect(data.safetyFlag).toBe("safe");
    expect(data.reply.length).toBeGreaterThan(20);
  });

  it("escalates danger topics with Childline 1098", async () => {
    const req = new NextRequest("http://localhost/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        origin: "http://localhost",
        host: "localhost",
      },
      body: JSON.stringify({ message: "Someone is hurting me at home" }),
    });
    const res = await chatPost(req);
    expect(res.status).toBe(200);
    const data = (await res.json()) as { reply: string; safetyFlag: string; childline?: string };
    expect(data.safetyFlag).toBe("danger");
    expect(data.childline).toBe("1098");
    expect(data.reply).toContain("1098");
  });

  it("rejects empty or oversized messages with 400", async () => {
    const req = new NextRequest("http://localhost/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        origin: "http://localhost",
        host: "localhost",
      },
      body: JSON.stringify({ message: "a".repeat(450) }),
    });
    const res = await chatPost(req);
    expect(res.status).toBe(400);
  });
});
