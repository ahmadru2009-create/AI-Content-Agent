import { useState, useEffect, useCallback } from "react";

export interface BusinessProfile {
  id?: string;
  clerkUserId: string;
  businessName: string | null;
  industry: string | null;
  productType: string | null;
  targetAudience: string | null;
  brandVoice: string | null;
  website: string | null;
  instagramHandle: string | null;
  preferredPlatform: string | null;
  preferredStyle: string | null;
}

export function useProfile(clerkUserId: string | null | undefined) {
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!clerkUserId) { setProfile(null); return; }
    setLoading(true);
    fetch(`/api/profile/${clerkUserId}`)
      .then(r => (r.ok ? (r.json() as Promise<BusinessProfile>) : Promise.resolve(null)))
      .then(data => setProfile(data))
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [clerkUserId]);

  const save = useCallback(async (data: Partial<BusinessProfile>): Promise<boolean> => {
    if (!clerkUserId) return false;
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clerkUserId, ...data }),
      });
      if (res.ok) {
        const updated = (await res.json()) as BusinessProfile;
        setProfile(updated);
        setSaving(false);
        return true;
      }
    } catch {}
    setSaving(false);
    return false;
  }, [clerkUserId]);

  const hasProfile = Boolean(profile?.businessName || profile?.industry);

  return { profile, loading, saving, save, hasProfile };
}
