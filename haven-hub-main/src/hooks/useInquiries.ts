import { useMutation } from "@tanstack/react-query";
import api from "@/lib/api";
import type { InquiryInput } from "@/lib/schemas";
import { toast } from "sonner";

export function useCreateInquiry() {
  return useMutation({
    mutationFn: async (input: InquiryInput) => {
      const { data } = await api.post("/inquiries", input);
      return data;
    },
    onSuccess: () => toast.success("Inquiry sent"),
    onError: () => toast.error("Failed to send inquiry"),
  });
}

