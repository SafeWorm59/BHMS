// Centralized mock data for the BHMS prototype
export type RoomStatus = "Available" | "Occupied" | "Maintenance";
export type RentStatus = "Paid" | "Unpaid" | "Overdue";
export type IssueStatus = "Pending" | "Ongoing" | "Resolved";

export const stats = {
  totalTenants: 48,
  totalRooms: 60,
  occupied: 52,
  monthlyIncome: 184500,
  unpaidRents: 7,
  openIssues: 4,
};

export const incomeChart = [
  { month: "Jan", income: 142000, expected: 160000 },
  { month: "Feb", income: 151000, expected: 160000 },
  { month: "Mar", income: 158000, expected: 165000 },
  { month: "Apr", income: 162000, expected: 165000 },
  { month: "May", income: 170500, expected: 170000 },
  { month: "Jun", income: 175200, expected: 175000 },
  { month: "Jul", income: 180000, expected: 180000 },
  { month: "Aug", income: 184500, expected: 185000 },
];

export const occupancyChart = [
  { name: "Occupied", value: 52 },
  { name: "Available", value: 6 },
  { name: "Maintenance", value: 2 },
];

export type Room = {
  id: string;
  number: string;
  floor: number;
  type: "Single" | "Double" | "Suite";
  rent: number;
  status: RoomStatus;
  tenant?: string;
};

export const rooms: Room[] = [
  { id: "r1", number: "101", floor: 1, type: "Single", rent: 3500, status: "Occupied", tenant: "Maria Santos" },
  { id: "r2", number: "102", floor: 1, type: "Double", rent: 5200, status: "Occupied", tenant: "Juan dela Cruz" },
  { id: "r3", number: "103", floor: 1, type: "Single", rent: 3500, status: "Available" },
  { id: "r4", number: "201", floor: 2, type: "Suite", rent: 7800, status: "Occupied", tenant: "Ana Reyes" },
  { id: "r5", number: "202", floor: 2, type: "Single", rent: 3500, status: "Maintenance" },
  { id: "r6", number: "203", floor: 2, type: "Double", rent: 5200, status: "Occupied", tenant: "Mark Villanueva" },
  { id: "r7", number: "301", floor: 3, type: "Single", rent: 3800, status: "Available" },
  { id: "r8", number: "302", floor: 3, type: "Suite", rent: 8200, status: "Occupied", tenant: "Liza Ong" },
  { id: "r9", number: "303", floor: 3, type: "Double", rent: 5500, status: "Occupied", tenant: "Carlos Mendoza" },
  { id: "r10", number: "304", floor: 3, type: "Single", rent: 3800, status: "Available" },
];

export type Tenant = {
  id: string;
  name: string;
  initials: string;
  room: string;
  moveIn: string;
  contact: string;
  email: string;
};

export const tenants: Tenant[] = [
  { id: "t1", name: "Maria Santos", initials: "MS", room: "101", moveIn: "2024-03-15", contact: "+63 917 555 0142", email: "maria.s@example.com" },
  { id: "t2", name: "Juan dela Cruz", initials: "JC", room: "102", moveIn: "2023-11-02", contact: "+63 917 555 0188", email: "juan.dc@example.com" },
  { id: "t3", name: "Ana Reyes", initials: "AR", room: "201", moveIn: "2024-01-20", contact: "+63 917 555 0233", email: "ana.r@example.com" },
  { id: "t4", name: "Mark Villanueva", initials: "MV", room: "203", moveIn: "2024-06-10", contact: "+63 917 555 0301", email: "mark.v@example.com" },
  { id: "t5", name: "Liza Ong", initials: "LO", room: "302", moveIn: "2023-08-05", contact: "+63 917 555 0444", email: "liza.o@example.com" },
  { id: "t6", name: "Carlos Mendoza", initials: "CM", room: "303", moveIn: "2024-09-12", contact: "+63 917 555 0512", email: "carlos.m@example.com" },
];

export type RentRecord = {
  id: string;
  tenant: string;
  room: string;
  amount: number;
  dueDate: string;
  status: RentStatus;
};

export const rentRecords: RentRecord[] = [
  { id: "p1", tenant: "Maria Santos", room: "101", amount: 3500, dueDate: "2025-04-05", status: "Paid" },
  { id: "p2", tenant: "Juan dela Cruz", room: "102", amount: 5200, dueDate: "2025-04-05", status: "Unpaid" },
  { id: "p3", tenant: "Ana Reyes", room: "201", amount: 7800, dueDate: "2025-03-28", status: "Overdue" },
  { id: "p4", tenant: "Mark Villanueva", room: "203", amount: 5200, dueDate: "2025-04-10", status: "Paid" },
  { id: "p5", tenant: "Liza Ong", room: "302", amount: 8200, dueDate: "2025-04-15", status: "Unpaid" },
  { id: "p6", tenant: "Carlos Mendoza", room: "303", amount: 5500, dueDate: "2025-03-22", status: "Overdue" },
];

export type Issue = {
  id: string;
  title: string;
  tenant: string;
  room: string;
  status: IssueStatus;
  lastMessage: string;
  unread: number;
  updatedAt: string;
  messages: { from: "tenant" | "staff"; text: string; time: string }[];
};

export const issues: Issue[] = [
  {
    id: "i1",
    title: "Leaking faucet in bathroom",
    tenant: "Maria Santos",
    room: "101",
    status: "Ongoing",
    lastMessage: "Plumber will come tomorrow at 10am.",
    unread: 2,
    updatedAt: "10:24 AM",
    messages: [
      { from: "tenant", text: "Hi, the bathroom faucet has been leaking since last night.", time: "Yesterday 8:12 PM" },
      { from: "staff", text: "Thanks for reporting. We'll send maintenance.", time: "Yesterday 8:30 PM" },
      { from: "staff", text: "Plumber will come tomorrow at 10am.", time: "10:24 AM" },
    ],
  },
  {
    id: "i2",
    title: "AC not cooling properly",
    tenant: "Ana Reyes",
    room: "201",
    status: "Pending",
    lastMessage: "AC barely cools the room at night.",
    unread: 1,
    updatedAt: "9:01 AM",
    messages: [{ from: "tenant", text: "AC barely cools the room at night.", time: "9:01 AM" }],
  },
  {
    id: "i3",
    title: "Wi-Fi keeps disconnecting",
    tenant: "Mark Villanueva",
    room: "203",
    status: "Resolved",
    lastMessage: "Router replaced — thanks!",
    unread: 0,
    updatedAt: "Mon",
    messages: [
      { from: "tenant", text: "Internet keeps dropping every hour.", time: "Mon 10:00 AM" },
      { from: "staff", text: "We'll replace the router today.", time: "Mon 11:30 AM" },
      { from: "tenant", text: "Router replaced — thanks!", time: "Mon 5:45 PM" },
    ],
  },
  {
    id: "i4",
    title: "Door lock stuck",
    tenant: "Liza Ong",
    room: "302",
    status: "Pending",
    lastMessage: "Lock won't turn from the inside.",
    unread: 0,
    updatedAt: "Sun",
    messages: [{ from: "tenant", text: "Lock won't turn from the inside.", time: "Sun 7:00 PM" }],
  },
];

export type Notification = {
  id: string;
  type: "rent" | "issue" | "alert";
  title: string;
  body: string;
  time: string;
  read: boolean;
};

export const notifications: Notification[] = [
  { id: "n1", type: "rent", title: "Rent overdue", body: "Ana Reyes (Room 201) — ₱7,800 overdue.", time: "10m ago", read: false },
  { id: "n2", type: "issue", title: "New issue reported", body: "Maria Santos opened a maintenance ticket.", time: "1h ago", read: false },
  { id: "n3", type: "alert", title: "Backup completed", body: "Daily backup finished successfully.", time: "3h ago", read: false },
  { id: "n4", type: "rent", title: "Payment received", body: "Mark Villanueva paid ₱5,200.", time: "Yesterday", read: true },
  { id: "n5", type: "issue", title: "Issue resolved", body: "Wi-Fi issue in Room 203 marked resolved.", time: "2 days ago", read: true },
];

export const recentActivity = [
  { id: "a1", icon: "payment", text: "Mark Villanueva paid rent for April", time: "2h ago" },
  { id: "a2", icon: "tenant", text: "New tenant added: Carlos Mendoza (Room 303)", time: "6h ago" },
  { id: "a3", icon: "issue", text: "Maria Santos reported a leaking faucet", time: "Yesterday" },
  { id: "a4", icon: "room", text: "Room 304 marked as Available", time: "Yesterday" },
  { id: "a5", icon: "alert", text: "Rent overdue: Ana Reyes (Room 201)", time: "2d ago" },
];

export const PHP = (n: number) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", maximumFractionDigits: 0 }).format(n);
