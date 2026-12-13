"use client";

import { LetterText } from "lucide-react";

export const VISITOR_ID_KEY = "mychat_visitor_id";
export const VISITOR_NAME_KEY = "mychat_visitor_name";

// Getting/Mutating visitor id | name
// Will live in local storage in window refresh
export function loadOrCreate(key: string) {
  const anonymous = "v_" + Math.random().toString(36).slice(2);
  const v = localStorage.getItem(key);
  if (!v) {
    localStorage.setItem(key, anonymous);
  }

  return v;
}

// Anonymous identity for users: Matches the legacy widget's key so returning users keep their conversations
export function loadOrMint(key: string, make: () => string): string {
  let v = localStorage.getItem(key);

  if (!v) {
    v = make();
    localStorage.setItem(key, v);
  }

  return v;
}
