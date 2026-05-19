import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import type { RoomInput } from "@/lib/schemas";
import { toast } from "sonner";

const ROOMS_KEY = ["rooms"];

export function useRooms(search?: string, status?: string, page = 1) {
  return useQuery({
    queryKey: [...ROOMS_KEY, { search, status, page }],
    queryFn: async () => {
      const { data } = await api.get("/rooms", { params: { search, status, page, per_page: 6 } });
      return data;
    },
  });
}

export function useAvailableRoomsList() {
  return useQuery({
    queryKey: ["available-rooms-list"],
    queryFn: async () => {
      const { data } = await api.get("/rooms", { params: { status: "Available" } });
      return data.data || data; // Handle both paginated and direct response
    },
  });
}

export function useCreateRoom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: RoomInput) => {
      const { data } = await api.post("/rooms", input);
      return data;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ROOMS_KEY }); toast.success("Room added"); },
    onError: () => toast.error("Failed to add room"),
  });
}

export function useUpdateRoom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: RoomInput }) => {
      const { data } = await api.put(`/rooms/${id}`, input);
      return data;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ROOMS_KEY }); toast.success("Room updated"); },
    onError: () => toast.error("Failed to update room"),
  });
}

export function useAvailableRooms() {
  return useQuery({
    queryKey: ["available-rooms"],
    queryFn: async () => {
      const { data } = await api.get("/rooms/available");
      return data;
    },
  });
}

export function useDeleteRoom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => { await api.delete(`/rooms/${id}`); },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ROOMS_KEY }); toast.success("Room deleted"); },
    onError: () => toast.error("Failed to delete room"),
  });
}
