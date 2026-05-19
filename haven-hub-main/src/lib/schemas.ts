import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
  remember: z.boolean().optional(),
});

export const roomSchema = z.object({
  number: z.string().min(1),
  floor: z.coerce.number().min(1),
  type: z.enum(["Single", "Double", "Suite"]),
  monthly_rent: z.coerce.number().min(0),
  status: z.enum(["Available", "Occupied", "Maintenance"]).default("Available"),
  tenant_id: z.string().nullable().optional(),
});

export const tenantSchema = z.object({
  full_name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  contact: z.string().min(1, "Contact is required"),
  room_id: z.string().min(1, "Room is required"),
  move_in_date: z.string().min(1),
  password: z.string().min(8).optional(),
});

export const paymentSchema = z.object({
  tenant_id: z.string().min(1),
  amount: z.coerce.number().min(0),
  due_date: z.string().min(1),
  paid_date: z.string().optional().nullable(),
  method: z.string().optional(),
});

export const issueSchema = z.object({
  title: z.string().min(1, "Title is required"),
  room_id: z.string().optional(),
  tenant_id: z.string().optional(),
  body: z.string().optional(),
});

export const messageSchema = z.object({
  issue_id: z.string(),
  body: z.string().min(1),
});

export const profileSchema = z.object({
  full_name: z.string().min(1),
  email: z.string().email(),
  contact: z.string().optional(),
});

export const passwordSchema = z.object({
  current_password: z.string().min(1),
  password: z.string().min(8),
  password_confirmation: z.string().min(1),
}).refine((d) => d.password === d.password_confirmation, {
  message: "Passwords do not match",
  path: ["password_confirmation"],
});

export const inquirySchema = z.object({
  room_id: z.string().optional().nullable(),
  name: z.string().min(1),
  email: z.string().email(),
  message: z.string().min(1),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RoomInput = z.infer<typeof roomSchema>;
export type TenantInput = z.infer<typeof tenantSchema>;
export type PaymentInput = z.infer<typeof paymentSchema>;
export type IssueInput = z.infer<typeof issueSchema>;
export type MessageInput = z.infer<typeof messageSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type PasswordInput = z.infer<typeof passwordSchema>;
export type InquiryInput = z.infer<typeof inquirySchema>;
