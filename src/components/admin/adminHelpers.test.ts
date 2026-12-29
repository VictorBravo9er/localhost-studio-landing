import { describe, expect, it } from "vitest";
import {
  createNotificationEntry,
  inferNotificationSeverity,
  markAllNotificationsRead,
  markNotificationRead,
  prependNotification,
} from "@/components/admin/adminNotifications";
import { isValidHttpUrl, slugify } from "@/components/admin/adminUtils";
import { buildAuditLogRange } from "@/lib/services/audit";
import {
  type OutboundPitchRecord,
  sortPitchesByNewest,
} from "@/lib/services/outbound";

describe("sortPitchesByNewest", () => {
  it("sorts pitches descending by created_at without mutating input", () => {
    const pitches = [
      { id: "old", created_at: "2026-12-01T10:00:00Z" },
      { id: "newest", created_at: "2026-12-29T10:00:00Z" },
      { id: "mid", created_at: "2026-12-15T10:00:00Z" },
    ] as OutboundPitchRecord[];

    const sorted = sortPitchesByNewest(pitches);
    expect(sorted.map((p) => p.id)).toEqual(["newest", "mid", "old"]);
    expect(pitches.map((p) => p.id)).toEqual(["old", "newest", "mid"]);
  });

  it("handles empty or nullish inputs", () => {
    expect(sortPitchesByNewest([])).toEqual([]);
    expect(sortPitchesByNewest(null)).toEqual([]);
    expect(sortPitchesByNewest(undefined)).toEqual([]);
  });
});

describe("buildAuditLogRange", () => {
  it("computes inclusive Supabase range bounds and clamps pageSize", () => {
    expect(buildAuditLogRange(1, 20)).toEqual({
      from: 0,
      to: 19,
      page: 1,
      pageSize: 20,
    });
    expect(buildAuditLogRange(3, 25)).toEqual({
      from: 50,
      to: 74,
      page: 3,
      pageSize: 25,
    });
    expect(buildAuditLogRange(-2, 500)).toEqual({
      from: 0,
      to: 99,
      page: 1,
      pageSize: 100,
    });
  });
});

describe("adminNotifications helpers", () => {
  it("caps prepended notification history at maxItems", () => {
    let list = [
      createNotificationEntry({
        id: "1",
        message: "First",
        createdAt: "2026-12-29T00:00:00Z",
      }),
    ];
    list = prependNotification(
      list,
      createNotificationEntry({
        id: "2",
        message: "Second",
        createdAt: "2026-12-29T00:01:00Z",
      }),
      2,
    );
    list = prependNotification(
      list,
      createNotificationEntry({
        id: "3",
        message: "Third",
        createdAt: "2026-12-29T00:02:00Z",
      }),
      2,
    );
    expect(list.map((n) => n.id)).toEqual(["3", "2"]);
  });

  it("marks individual and all notifications as read", () => {
    const items = [
      createNotificationEntry({
        id: "a",
        message: "A",
        createdAt: "2026-12-29T00:00:00Z",
      }),
      createNotificationEntry({
        id: "b",
        message: "B",
        createdAt: "2026-12-29T00:01:00Z",
      }),
    ];
    const single = markNotificationRead(items, "a");
    expect(single.find((n) => n.id === "a")?.read).toBe(true);
    expect(single.find((n) => n.id === "b")?.read).toBe(false);

    const all = markAllNotificationsRead(single);
    expect(all.every((n) => n.read)).toBe(true);
  });

  it("infers notification severity from message text", () => {
    expect(inferNotificationSeverity("Error: failed to send")).toBe("error");
    expect(inferNotificationSeverity("Imported 3; skipped 1")).toBe("warning");
    expect(inferNotificationSeverity("Pitch draft updated.")).toBe("success");
    expect(inferNotificationSeverity("Loaded file.csv")).toBe("info");
  });
});

describe("adminUtils", () => {
  it("validates http and https URLs only", () => {
    expect(isValidHttpUrl("https://localhoststudio.app")).toBe(true);
    expect(isValidHttpUrl("http://example.com")).toBe(true);
    expect(isValidHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isValidHttpUrl("not-a-url")).toBe(false);
    expect(isValidHttpUrl("")).toBe(false);
  });

  it("slugifies titles cleanly", () => {
    expect(slugify("Brahmaputra Coffee & Bakery!")).toBe(
      "brahmaputra-coffee-bakery",
    );
  });
});
