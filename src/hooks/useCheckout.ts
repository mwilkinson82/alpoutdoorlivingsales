import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function useCheckout() {
  const [loading, setLoading] = useState(false);

  const startCheckout = async (email?: string, includeProposalKit?: boolean, includeLiveQa?: boolean) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: {
          ...(email ? { email } : {}),
          ...(includeProposalKit ? { include_proposal_kit: true } : {}),
          ...(includeLiveQa ? { include_live_qa: true } : {}),
        },
      });

      if (error) throw error;
      if (data?.url) {
        // Meta Pixel: InitiateCheckout event
        window.fbq?.('track', 'InitiateCheckout', { currency: 'USD', value: 297.00 });
        window.location.href = data.url;
      } else {
        throw new Error("No checkout URL returned");
      }
    } catch (err: any) {
      console.error("Checkout error:", err);
      toast.error("Failed to start checkout. Please try again.");
      setLoading(false);
    }
  };

  return { startCheckout, loading };
}
