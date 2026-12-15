"use client";

import { WidgetHeader } from "@/app/widget/components/WidgetHeader";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { useCallback, useEffect, useState } from "react";
import { ChatTab } from "./components/ChatTab/ChatTab";
import {
  loadOrMint,
  VISITOR_ID_KEY,
  VISITOR_NAME_KEY,
} from "./lib/widget-utils";

export default function WidgetPage() {
  // STATE MANAGEMENT
  const [appId, setAppId] = useState<Id<"workspaces"> | null>(null);
  const [conversationId, setConversationId] =
    useState<Id<"conversations"> | null>(null);
  const [visitorId, setVisitorId] = useState<string | null>(null);
  const [visitorName, setVisitorName] = useState<string | null>(null);
  // CONVEX
  const createConversation = useMutation(api.conversations.createForVisitor);
  const config = useQuery(
    api.widget.getConfig,
    appId ? { workspaceId: appId } : "skip",
  );
  const roster = useQuery(
    api.presence.publicRoster,
    appId ? { workspaceId: appId } : "skip",
  );

  console.log(config);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("app_id");
    if (id) setAppId(id as Id<"workspaces">);

    setVisitorId(
      loadOrMint(
        VISITOR_ID_KEY,
        () => "v_" + Math.random().toString(36).slice(2),
      ),
    );

    setVisitorName(
      loadOrMint(
        VISITOR_NAME_KEY,
        () => "Visitor" + Math.floor(1000 + Math.random() * 9000),
      ),
    );
  }, []);

  // Lazily initialize brand new conversation on first send. Otherwise, return existing thread
  const ensureConversation =
    useCallback(async (): Promise<Id<"conversations"> | null> => {
      if (conversationId) return conversationId;
      if (!visitorId || !visitorName || !appId) return null;

      try {
        const id = await createConversation({
          workspaceId: appId,
          visitorId,
          visitorName,
        });

        setConversationId(id);
        return id;
      } catch {
        return null;
      }
    }, [conversationId, visitorName, visitorId, createConversation, appId]);

  return (
    <div>
      <WidgetHeader
        title={config?.appearance.title ?? "Chat with us"}
        logoUrl={config?.appearance.logoUrl ?? null}
        roster={roster}
      />
      <ChatTab
        conversationId={conversationId}
        onEnsureConversation={ensureConversation}
        visitorId={visitorId}
      />
    </div>
  );
}
