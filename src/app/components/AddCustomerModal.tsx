import { useState } from "react";
import { X, User, Phone, MapPin, Package, IndianRupee, Calendar } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import type { Customer, MealDay } from "./Dashboard";

interface AddCustomerModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (c: Customer) => void;
  nextId: number;
}

const PLAN_DAYS: Record<string, number> = {
  Weekly: 7,
  Monthly: 30,
  Bimonthly: 56,
  Quarterly: 90,
};

export function AddCustomerModal({ open, onClose, onAdd, nextId }: AddCustomerModalProps) {
  const [form, setForm] = useState({
    name: "",
    mobile: "",
    address: "",
    planType: "Monthly",
    totalDays: "30",
    totalFees: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!/^\d{10}$/.test(form.mobile)) e.mobile = "Enter valid 10-digit mobile";
    if (!form.address.trim()) e.address = "Address is required";
    if (!form.totalFees || isNaN(Number(form.totalFees)) || Number(form.totalFees) <= 0) e.totalFees = "Enter valid fees";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    const days = Number(form.totalDays);
    const newCustomer: Customer = {
      id: nextId,
      name: form.name.trim(),
      mobile: form.mobile,
      address: form.address.trim(),
      joiningDate: new Date().toISOString().slice(0, 10),
      planType: form.planType,
      totalDays: days,
      totalFees: Number(form.totalFees),
      paidAmount: 0,
      status: "Active",
      notes: "",
      activeDays: 0,
      attendance: Array.from<MealDay>({ length: days }, () => ({ lunch: false, dinner: false })),
    };
    onAdd(newCustomer);
    setForm({ name: "", mobile: "", address: "", planType: "Monthly", totalDays: "30", totalFees: "" });
    setErrors({});
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className="relative bg-card rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-md max-h-[90vh] overflow-y-auto"
          >
            {/* Handle */}
            <div className="sm:hidden w-10 h-1 bg-muted rounded-full mx-auto mt-3 mb-1" />

            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div>
                <h2 className="text-foreground text-base">Add New Customer</h2>
                <p className="text-muted-foreground text-xs">Fill in customer details</p>
              </div>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted transition-colors">
                <X size={16} className="text-muted-foreground" />
              </button>
            </div>

            <div className="px-5 py-4 space-y-3.5">
              <FormField
                icon={<User size={14} />}
                label="Customer Name *"
                error={errors.name}
              >
                <input
                  type="text"
                  placeholder="e.g. Rahul Patil"
                  value={form.name}
                  onChange={e => set("name", e.target.value)}
                  className="w-full px-3 py-2.5 text-xs bg-muted rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground placeholder:text-muted-foreground"
                />
              </FormField>

              <FormField icon={<Phone size={14} />} label="Mobile Number *" error={errors.mobile}>
                <input
                  type="tel"
                  placeholder="10-digit number"
                  value={form.mobile}
                  onChange={e => set("mobile", e.target.value)}
                  maxLength={10}
                  className="w-full px-3 py-2.5 text-xs bg-muted rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground placeholder:text-muted-foreground"
                />
              </FormField>

              <FormField icon={<MapPin size={14} />} label="Address *" error={errors.address}>
                <textarea
                  placeholder="Full address"
                  value={form.address}
                  onChange={e => set("address", e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2.5 text-xs bg-muted rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground placeholder:text-muted-foreground resize-none"
                />
              </FormField>

              <div className="grid grid-cols-2 gap-3">
                <FormField icon={<Package size={14} />} label="Plan Type">
                  <select
                    value={form.planType}
                    onChange={e => {
                      const plan = e.target.value;
                      set("planType", plan);
                      if (PLAN_DAYS[plan]) set("totalDays", String(PLAN_DAYS[plan]));
                    }}
                    className="w-full px-3 py-2.5 text-xs bg-muted rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground"
                  >
                    <option>Weekly</option>
                    <option>Monthly</option>
                    <option>Bimonthly</option>
                    <option>Quarterly</option>
                  </select>
                </FormField>

                <FormField icon={<Calendar size={14} />} label="Total Days">
                  <input
                    type="number"
                    value={form.totalDays}
                    onChange={e => set("totalDays", e.target.value)}
                    min={1}
                    className="w-full px-3 py-2.5 text-xs bg-muted rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground"
                  />
                </FormField>
              </div>

              <FormField icon={<IndianRupee size={14} />} label="Total Fees (₹) *" error={errors.totalFees}>
                <input
                  type="number"
                  placeholder="e.g. 15000"
                  value={form.totalFees}
                  onChange={e => set("totalFees", e.target.value)}
                  className="w-full px-3 py-2.5 text-xs bg-muted rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground placeholder:text-muted-foreground"
                />
              </FormField>
            </div>

            <div className="px-5 py-4 border-t border-border flex gap-2">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 text-xs rounded-xl border border-border bg-muted hover:bg-accent text-foreground transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                className="flex-1 py-2.5 text-xs rounded-xl bg-primary hover:bg-blue-700 text-white transition-colors"
              >
                Save Customer
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function FormField({ icon, label, error, children }: { icon: React.ReactNode; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1.5">
        <span className="text-muted-foreground">{icon}</span>
        {label}
      </label>
      {children}
      {error && <p className="text-destructive text-xs mt-1">{error}</p>}
    </div>
  );
}
