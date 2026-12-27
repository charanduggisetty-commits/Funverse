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

  it("clarifies Studies, Culture, Sports, Health, and Happy doubts accurately", async () => {
    const cases: Array<{ message: string; locale?: "en" | "te"; mustMatch: RegExp }> = [
      { message: "Explain fractions simply", mustMatch: /numerator|slice|pizza/i },
      { message: "Tell me about Diwali festival", mustMatch: /light|diya|rangoli/i },
      { message: "Tell me about Kuchipudi and Bharatanatyam", mustMatch: /classical|dance|mudra/i },
      { message: "Tell me about chess", mustMatch: /chaturanga|india|anand/i },
      { message: "Why is yoga good?", mustMatch: /breath|pranayama|calm/i },
      { message: "Make me happy and smile!", mustMatch: /smile|cheer|proud|bright|amazing/i },
      { message: "table of 9", mustMatch: /9×10=90/ },
      { message: "పండుగలు మరియు సంస్కృతి గురించి చెప్పు", locale: "te", mustMatch: /దీపావళి|సంస్కృతి/ },
    ];

    for (const c of cases) {
      const req = new NextRequest("http://localhost/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          origin: "http://localhost",
          host: "localhost",
        },
        body: JSON.stringify({ message: c.message, locale: c.locale ?? "en" }),
      });
      const res = await chatPost(req);
      expect(res.status).toBe(200);
      const data = (await res.json()) as { reply: string; safetyFlag: string; mood?: string };
      expect(data.safetyFlag).toBe("safe");
      expect(data.reply).toMatch(c.mustMatch);
      expect(data.mood).toBeTruthy();
      expect(data.reply).not.toMatch(/Hope that makes|What else would you like|Yay for asking/i);
    }
  });

  it("answers maths directly without additional fluff", async () => {
    const req = new NextRequest("http://localhost/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        origin: "http://localhost",
        host: "localhost",
      },
      body: JSON.stringify({ message: "what is 12 + 34?", locale: "en" }),
    });
    const res = await chatPost(req);
    expect(res.status).toBe(200);
    const data = (await res.json()) as { reply: string };
    expect(data.reply).toBe("12 + 34 = 46");
  });
});
