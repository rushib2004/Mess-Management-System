import { useState } from "react";
import {
  Users, IndianRupee, TrendingUp,
  Search, Filter, Plus, ChevronLeft, ChevronRight,
  Trash2, Eye, Bell, UtensilsCrossed, Coffee
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export interface MealDay {
  lunch: boolean;
  dinner: boolean;
}

export interface Customer {
  id: number;
  name: string;
  mobile: string;
  address: string;
  joiningDate: string;
  planType: string;
  totalDays: number;
  totalFees: number;
  paidAmount: number;
  status: "Active" | "Inactive";
  notes: string;
  /** attendance[i].lunch / .dinner — only indices < activeDays are "past" */
  attendance: MealDay[];
  /** how many days have elapsed (determines which days are past vs future) */
  activeDays: number;
}

// Helpers
export const totalMeals = (c: Customer) => c.totalDays * 2;
export const lunchCount = (c: Customer) =>
  c.attendance.slice(0, c.activeDays).filter(d => d.lunch).length;
export const dinnerCount = (c: Customer) =>
  c.attendance.slice(0, c.activeDays).filter(d => d.dinner).length;
export const mealsConsumed = (c: Customer) => lunchCount(c) + dinnerCount(c);

function makeAttendance(days: number, activeDays: number): MealDay[] {
  return Array.from({ length: days }, (_, i) => {
    if (i >= activeDays) return { lunch: false, dinner: false };
    const r = Math.random();
    return { lunch: r > 0.15, dinner: r > 0.25 };
  });
}

export const INITIAL_CUSTOMERS: Customer[] = [
  { id: 1, name: "Rahul Patil",   mobile: "9876543210", address: "123, Shivaji Nagar, Pune",  joiningDate: "2024-01-05", planType: "Monthly",   totalDays: 56, totalFees: 15000, paidAmount: 10000, status: "Active",   notes: "",                 activeDays: 35, attendance: makeAttendance(56, 35) },
  { id: 2, name: "Priya Sharma",  mobile: "9123456789", address: "45, MG Road, Nagpur",         joiningDate: "2024-01-10", planType: "Quarterly",  totalDays: 90, totalFees: 22500, paidAmount: 22500, status: "Active",   notes: "Vegetarian only",  activeDays: 72, attendance: makeAttendance(90, 72) },
  { id: 3, name: "Amit Kumar",    mobile: "9988776655", address: "78, Koregaon Park, Pune",     joiningDate: "2024-02-01", planType: "Monthly",   totalDays: 30, totalFees: 8000,  paidAmount: 5000,  status: "Active",   notes: "",                 activeDays: 22, attendance: makeAttendance(30, 22) },
  { id: 4, name: "Sneha Desai",   mobile: "9765432109", address: "12, FC Road, Pune",            joiningDate: "2024-01-15", planType: "Monthly",   totalDays: 56, totalFees: 12000, paidAmount: 12000, status: "Active",   notes: "No onion garlic",  activeDays: 40, attendance: makeAttendance(56, 40) },
  { id: 5, name: "Vikram Joshi",  mobile: "9654321098", address: "33, Aundh, Pune",              joiningDate: "2024-02-10", planType: "Quarterly",  totalDays: 90, totalFees: 20000, paidAmount: 8000,  status: "Inactive", notes: "On leave",         activeDays: 45, attendance: makeAttendance(90, 45) },
  { id: 6, name: "Pooja Mehra",   mobile: "9543210987", address: "67, Kothrud, Pune",            joiningDate: "2024-01-20", planType: "Monthly",   totalDays: 56, totalFees: 13500, paidAmount: 13500, status: "Active",   notes: "",                 activeDays: 50, attendance: makeAttendance(56, 50) },
  { id: 7, name: "Rohan Verma",   mobile: "9432109876", address: "89, Hadapsar, Pune",           joiningDate: "2024-02-05", planType: "Monthly",   totalDays: 30, totalFees: 9000,  paidAmount: 4500,  status: "Active",   notes: "",                 activeDays: 18, attendance: makeAttendance(30, 18) },
  { id: 8, name: "Anita Singh",   mobile: "9321098765", address: "55, Wanowrie, Pune",           joiningDate: "2024-01-08", planType: "Quarterly",  totalDays: 90, totalFees: 18000, paidAmount: 15000, status: "Active",   notes: "Diabetic diet",    activeDays: 80, attendance: makeAttendance(90, 80) },
];

const PAGE_SIZE = 5;

interface DashboardProps {
  onSelectCustomer: (c: Customer) => void;
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  onAddCustomer: () => void;
}

const StatCard = ({
  icon, label, value, sub, color,
}: {
  icon: React.ReactNode; label: string; value: string; sub: string; color: string;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-card rounded-xl p-5 shadow-sm border border-border flex gap-4 items-start"
  >
    <div className={`rounded-xl p-3 ${color} shrink-0`}>{icon}</div>
    <div className="flex-1 min-w-0">
      <p className="text-muted-foreground text-xs mb-0.5">{label}</p>
      <p className="text-foreground text-xl">{value}</p>
      <p className="text-muted-foreground text-xs mt-0.5">{sub}</p>
    </div>
  </motion.div>
);

export function Dashboard({ onSelectCustomer, customers, setCustomers, onAddCustomer }: DashboardProps) {
  const [search, setSearch]         = useState("");
  const [filterStatus, setFilterStatus] = useState<"All" | "Active" | "Inactive">("All");
  const [page, setPage]             = useState(1);

  const filtered = customers.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.mobile.includes(search);
    const matchStatus = filterStatus === "All" || c.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Stats
  const totalCustomers = customers.length;
  // "today" = last active day index (activeDays - 1) — simulate today's presence count
  const todayLunch  = customers.filter(c => c.activeDays > 0 && c.attendance[c.activeDays - 1]?.lunch).length;
  const todayDinner = customers.filter(c => c.activeDays > 0 && c.attendance[c.activeDays - 1]?.dinner).length;
  const pendingPayments = customers.reduce((s, c) => s + (c.totalFees - c.paidAmount), 0);

  const handleRemove = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setCustomers(prev => prev.filter(c => c.id !== id));
  };

  return (
    <div className="min-h-screen bg-background font-[Inter]">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-3">
          <div className="flex items-center gap-2.5 flex-1">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
              <UtensilsCrossed size={16} className="text-white" />
            </div>
            <span className="text-foreground hidden sm:block text-base">Mess Management System</span>
            <span className="text-foreground sm:hidden text-sm">MEES</span>
          </div>
          <div className="flex items-center gap-2">
            <button className="relative p-2 rounded-lg hover:bg-muted transition-colors">
              <Bell size={18} className="text-muted-foreground" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-destructive rounded-full" />
            </button>
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-xs cursor-pointer select-none">
              MO
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={<Users size={20} className="text-blue-600" />}
            label="Total Customers"
            value={String(totalCustomers)}
            sub={`${customers.filter(c => c.status === "Active").length} active`}
            color="bg-blue-50"
          />
          <StatCard
            icon={<Coffee size={20} className="text-orange-500" />}
            label="Today's Lunch"
            value={String(todayLunch)}
            sub={`of ${totalCustomers} customers`}
            color="bg-orange-50"
          />
          <StatCard
            icon={<UtensilsCrossed size={20} className="text-purple-600" />}
            label="Today's Dinner"
            value={String(todayDinner)}
            sub={`of ${totalCustomers} customers`}
            color="bg-purple-50"
          />
          <StatCard
            icon={<IndianRupee size={20} className="text-red-500" />}
            label="Pending Payments"
            value={`₹${(pendingPayments / 1000).toFixed(1)}k`}
            sub="Across all customers"
            color="bg-red-50"
          />
        </div>

        {/* Table card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-xl shadow-sm border border-border overflow-hidden"
        >
          {/* Toolbar */}
          <div className="px-5 py-4 border-b border-border flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <div className="flex-1">
              <h2 className="text-foreground text-base">Customer List</h2>
              <p className="text-muted-foreground text-xs">{filtered.length} customers found</p>
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-none sm:w-56">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search customers..."
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1); }}
                  className="w-full pl-8 pr-3 py-2 text-xs bg-muted rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground placeholder:text-muted-foreground"
                />
              </div>
              <div className="relative">
                <select
                  value={filterStatus}
                  onChange={e => { setFilterStatus(e.target.value as any); setPage(1); }}
                  className="appearance-none pl-3 pr-8 py-2 text-xs bg-muted rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground cursor-pointer"
                >
                  <option value="All">All</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
                <Filter size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Desktop table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-muted/50">
                  <th className="text-left px-5 py-3 text-xs text-muted-foreground">Sr No</th>
                  <th className="text-left px-5 py-3 text-xs text-muted-foreground">Customer Name</th>
                  <th className="text-left px-5 py-3 text-xs text-muted-foreground">Meals Consumed</th>
                  <th className="text-left px-5 py-3 text-xs text-muted-foreground">Lunch / Dinner</th>
                  <th className="text-left px-5 py-3 text-xs text-muted-foreground">Status</th>
                  <th className="text-left px-5 py-3 text-xs text-muted-foreground">Action</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {paginated.map((c, idx) => {
                    const meals   = mealsConsumed(c);
                    const maxMeals = totalMeals(c);
                    const lc = lunchCount(c);
                    const dc = dinnerCount(c);
                    return (
                      <motion.tr
                        key={c.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => onSelectCustomer(c)}
                        className="border-t border-border hover:bg-accent/40 cursor-pointer transition-colors"
                      >
                        <td className="px-5 py-3.5 text-xs text-muted-foreground">{(page - 1) * PAGE_SIZE + idx + 1}</td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs shrink-0">
                              {c.name.charAt(0)}
                            </div>
                            <div>
                              <p className="text-foreground text-xs">{c.name}</p>
                              <p className="text-muted-foreground text-xs">{c.mobile}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div
                                className="h-full bg-primary rounded-full"
                                style={{ width: `${(meals / maxMeals) * 100}%` }}
                              />
                            </div>
                            <span className="text-xs text-foreground whitespace-nowrap">{meals} / {maxMeals}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-1.5 text-xs">
                            <span className="flex items-center gap-1 bg-orange-50 text-orange-600 px-1.5 py-0.5 rounded-md">
                              <Coffee size={10} /> {lc}
                            </span>
                            <span className="flex items-center gap-1 bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded-md">
                              <UtensilsCrossed size={10} /> {dc}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs ${c.status === "Active" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
                            <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${c.status === "Active" ? "bg-green-500" : "bg-red-400"}`} />
                            {c.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-1.5">
                            <button onClick={e => { e.stopPropagation(); onSelectCustomer(c); }} className="p-1.5 rounded-lg hover:bg-primary/10 text-primary transition-colors">
                              <Eye size={14} />
                            </button>
                            <button onClick={e => handleRemove(e, c.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-destructive transition-colors">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="sm:hidden divide-y divide-border">
            {paginated.map(c => {
              const meals    = mealsConsumed(c);
              const maxMeals = totalMeals(c);
              return (
                <div key={c.id} onClick={() => onSelectCustomer(c)} className="px-4 py-3.5 hover:bg-accent/40 cursor-pointer transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs">{c.name.charAt(0)}</div>
                      <div>
                        <p className="text-foreground text-sm">{c.name}</p>
                        <p className="text-muted-foreground text-xs">{c.mobile}</p>
                      </div>
                    </div>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs ${c.status === "Active" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
                      {c.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 ml-10">
                    <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${(meals / maxMeals) * 100}%` }} />
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">{meals}/{maxMeals} meals</span>
                  </div>
                </div>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div className="py-16 text-center text-muted-foreground text-sm">No customers found.</div>
          )}

          {/* Pagination */}
          <div className="px-5 py-3.5 border-t border-border flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Showing {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
            </p>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <ChevronLeft size={14} className="text-muted-foreground" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)} className={`w-7 h-7 rounded-lg text-xs transition-colors ${p === page ? "bg-primary text-white" : "hover:bg-muted text-muted-foreground"}`}>{p}</button>
              ))}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <ChevronRight size={14} className="text-muted-foreground" />
              </button>
            </div>
          </div>
        </motion.div>
      </main>

      {/* FAB */}
      <button
        onClick={onAddCustomer}
        className="fixed bottom-6 right-6 w-14 h-14 bg-primary hover:bg-blue-700 text-white rounded-2xl shadow-lg hover:shadow-xl flex items-center justify-center transition-all active:scale-95 z-20"
      >
        <Plus size={22} />
      </button>
    </div>
  );
}
