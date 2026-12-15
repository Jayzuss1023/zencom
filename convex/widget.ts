import { v } from "convex/values";
import { query, QueryCtx } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";

const DEFAULT_APPEARANCE = {
  themeColor: "#0F172A",
  buttonColor: "#4F46E5",
  cornerRadius: 16,
  title: "Chat with us",
  titleColor: "#FFFFFF",
  position: "bottom-right" as const,
  bottomMargin: 20,
  sideMargin: 20,
  notificationSound: true,
};

const DEFAULT_SETTINGS = {
  proactiveMessage: {
    enabled: false,
    delaySeconds: 10,
    text: "Hi there! 👋 Can we help you with anything?",
  },
  leadCapture: {
    enabled: false,
    requiredFields: ["email"] as Array<
      "firstName" | "lastName" | "email" | "phone"
    >,
  },
  faqEnabled: true,
};

const appearanceShape = v.object({
  themeColor: v.string(),
  buttonColor: v.string(),
  cornerRadius: v.number(),
  title: v.string(),
  titleColor: v.string(),
  logoUrl: v.union(v.string(), v.null()),
  position: v.union(v.literal("bottom-right"), v.literal("bottom-left")),
  bottomMargin: v.number(),
  sideMargin: v.number(),
  notificationSound: v.boolean(),
});

const settingsShape = v.object({
  proactiveMessage: v.object({
    enabled: v.boolean(),
    delaySeconds: v.number(),
    text: v.string(),
  }),
  leadCapture: v.object({
    enabled: v.boolean(),
    requiredFields: v.array(
      v.union(
        v.literal("firstName"),
        v.literal("lastName"),
        v.literal("email"),
        v.literal("phone"),
      ),
    ),
  }),
  faqEnabled: v.boolean(),
});

export const getConfig = query({
  args: { workspaceId: v.id("workspaces") },
  returns: v.union(
    v.object({
      workspaceName: v.string(),
      appearance: appearanceShape,
      settings: settingsShape,
    }),
    v.null(),
  ),
  handler: async (ctx, { workspaceId }) => {
    const ws = await ctx.db.get(workspaceId);
    if (!ws) return null;

    const appearance = await resolveAppearance(ctx, workspaceId);
    console.log(appearance);

    const settingsRow = await ctx.db
      .query("widgetSettings")
      .withIndex("by_workspace", (q) => q.eq("workspaceId", workspaceId))
      .unique();

    const settings = settingsRow
      ? {
          proactiveMessage: settingsRow.proactiveMessage,
          leadCapture: settingsRow.leadCapture,
          faqEnabled: settingsRow.faqEnabled,
        }
      : DEFAULT_SETTINGS;

    console.log(settings);

    return {
      workspaceName: ws.name,
      appearance,
      settings,
    };
  },
});

// Resolve the appearance for a workspace. Falls back to default.
// Resolves the logo storage id to a URL (URLs expire, so we never persist them)
export async function resolveAppearance(
  ctx: QueryCtx,
  workspaceId: Id<"workspaces">,
): Promise<{
  themeColor: string;
  buttonColor: string;
  cornerRadius: number;
  title: string;
  titleColor: string;
  logoUrl: string | null;
  position: "bottom-right" | "bottom-left";
  bottomMargin: number;
  sideMargin: number;
  notificationSound: boolean;
}> {
  const row: Doc<"widgetAppearance"> | null = await ctx.db
    .query("widgetAppearance")
    .withIndex("by_workspace", (q) => q.eq("workspaceId", workspaceId))
    .unique();

  if (!row) {
    return { ...DEFAULT_APPEARANCE, logoUrl: null };
  }

  const logoUrl = row.logoStorageId
    ? await ctx.storage.getUrl(row.logoStorageId)
    : null;

  return {
    themeColor: row.themeColor,
    buttonColor: row.buttonColor,
    cornerRadius: row.cornerRadius,
    title: row.title,
    titleColor: row.titleColor,
    logoUrl,
    position: row.position,
    bottomMargin: row.bottomMargin,
    sideMargin: row.sideMargin,
    notificationSound: row.notificationSound,
  };
}
