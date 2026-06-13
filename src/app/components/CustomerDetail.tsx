import { useState } from "react";
import {
  ArrowLeft, Phone, MapPin, Calendar, Package,
  Clock, IndianRupee, Edit2, Trash2, Save, User,
  Coffee, UtensilsCrossed, CheckCircle2, XCircle
} from "lucide-react";
import { motion } from "motion/react";
import type { Customer, MealDay } from "./Dashboard";
import { lunchCount, dinnerCount, mealsConsumed, totalMeals } from "./Dashboard";

interface CustomerDetailProps {
  customer: Customer;
  onBack: () => void;
  onUpdate: (updated: Customer) => void;
  onDelete: (id: number) => void;
}

export function CustomerDetail({ customer, onBack, onUpdate, onDelete }: CustomerDetailProps) {
  const [attendance, setAttendance] = useState<MealDay[]>(customer.attendance);
  const [notes, setNotes]           = useState(customer.notes || "");
  const [paidAmount, setPaidAmount] = useState(customer.paidAmount);
  const [paidInput, setPaidInput]   = useState(String(customer.paidAmount));
  const [editMode, setEditMode]     = useState(false);
  const [editData, setEditData]     = useState({
    name:     customer.name,
    mobile:   customer.mobile,
    address:  customer.address,
    planType: customer.planType,
    status:   customer.status as "Active" | "Inactive",
  });

  const activeDays = customer.activeDays;

  // derived stats
  const lc       = attendance.slice(0, activeDays).filter(d => d.lunch).length;
  const dc       = attendance.slice(0, activeDays).filter(d => d.dinner).length;
  const consumed = lc + dc;
  const maxMeals = customer.totalDays * 2;
  const remaining = maxMeals - consumed;
  const pct      = activeDays > 0 ? Math.round((consumed / (activeDays * 2)) * 100) : 0;

  // payment
  const payRemaining = customer.totalFees - paidAmount;
  const paidPct      = Math.round((paidAmount / customer.totalFees) * 100);

  const toggleMeal = (dayIdx: number, meal: "lunch" | "dinner") => {
    if (dayIdx >= activeDays) return;
    setAttendance(prev => {
      const next = [...prev];
      next[dayIdx] = { ...next[dayIdx], [meal]: !next[dayIdx][meal] };
      return next;
    });
  };

  const handleSave = () => {
    const paid = Math.min(Math.max(0, Number(paidInput) || 0), customer.totalFees);
    setPaidAmount(paid);
    setPaidInput(String(paid));
    onUpdate({ ...customer, ...editData, attendance, notes, paidAmount: paid });
  };

  return (
    <div className="min-h-screen bg-background font-[Inter]">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-30 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-3">
          <button onClick={onBack} className="p-2 rounded-lg hover:bg-muted transition-colors">
            <ArrowLeft size={18} className="text-muted-foreground" />
          </button>
          <div className="flex-1">
            <p className="text-foreground text-sm">{customer.name}</p>
            <p className="text-muted-foreground text-xs">ID: #MESS{String(customer.id).padStart(4, "0")}</p>
          </div>
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs ${customer.status === "Active" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
            <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${customer.status === "Active" ? "bg-green-500" : "bg-red-400"}`} />
            {customer.status}
          </span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-5">

        {/* Profile */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="bg-card rounded-xl shadow-sm border border-border p-5">
          <div className="flex items-start gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <User size={28} className="text-primary" />
            </div>
            {!editMode ? (
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InfoRow icon={<User size={14} />}     label="Full Name"    value={editData.name} />
                <InfoRow icon={<Phone size={14} />}    label="Mobile"       value={editData.mobile} />
                <InfoRow icon={<MapPin size={14} />}   label="Address"      value={editData.address} />
                <InfoRow icon={<Calendar size={14} />} label="Joining Date" value={new Date(customer.joiningDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} />
                <InfoRow icon={<Package size={14} />}  label="Plan Type"    value={editData.planType} />
                <InfoRow icon={<Clock size={14} />}    label="Total Days"   value={`${customer.totalDays} Days`} />
              </div>
            ) : (
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <EditField label="Full Name" value={editData.name}     onChange={v => setEditData(p => ({ ...p, name: v }))} />
                <EditField label="Mobile"   value={editData.mobile}   onChange={v => setEditData(p => ({ ...p, mobile: v }))} />
                <EditField label="Address"  value={editData.address}  onChange={v => setEditData(p => ({ ...p, address: v }))} />
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Status</label>
                  <select value={editData.status} onChange={e => setEditData(p => ({ ...p, status: e.target.value as any }))} className="w-full px-3 py-2 text-xs bg-muted rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Plan Type</label>
                  <select value={editData.planType} onChange={e => setEditData(p => ({ ...p, planType: e.target.value }))} className="w-full px-3 py-2 text-xs bg-muted rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground">
                    <option>Monthly</option><option>Quarterly</option><option>Weekly</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Attendance */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="bg-card rounded-xl shadow-sm border border-border overflow-hidden">
          {/* Section header */}
          <div className="px-5 py-4 border-b border-border">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1">
                <h3 className="text-foreground text-sm">Attendance Tracker</h3>
                <p className="text-muted-foreground text-xs mt-0.5">{customer.totalDays}-day plan · 2 meals/day</p>
              </div>
              <div className="flex items-center gap-3 text-xs flex-wrap">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm bg-[#10b981]" />Present</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm bg-destructive" />Absent</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm bg-muted border border-border" />Future</span>
              </div>
            </div>
          </div>

          {/* Summary strip */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-px bg-border">
            <SummaryTile label="Lunch Attended"   value={`${lc} / ${customer.totalDays}`} icon={<Coffee size={14} className="text-orange-500" />}   bg="bg-orange-50" textColor="text-orange-700" />
            <SummaryTile label="Dinner Attended"  value={`${dc} / ${customer.totalDays}`} icon={<UtensilsCrossed size={14} className="text-purple-500" />} bg="bg-purple-50" textColor="text-purple-700" />
            <SummaryTile label="Meals Consumed"   value={`${consumed} / ${maxMeals}`}    icon={<CheckCircle2 size={14} className="text-green-600" />}  bg="bg-green-50"  textColor="text-green-700" />
            <SummaryTile label="Remaining Meals"  value={String(remaining)}               icon={<XCircle size={14} className="text-red-500" />}        bg="bg-red-50"    textColor="text-red-600" />
            <SummaryTile label="Attendance Rate"  value={`${pct}%`}                       icon={<Calendar size={14} className="text-blue-600" />}      bg="bg-blue-50"   textColor="text-primary" />
          </div>

          {/* Attendance grid — desktop table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-muted/40">
                  <th className="text-left px-4 py-2.5 text-muted-foreground w-16">Day</th>
                  <th className="text-center px-3 py-2.5 text-muted-foreground">
                    <span className="flex items-center justify-center gap-1"><Coffee size={12} className="text-orange-500" /> Lunch</span>
                  </th>
                  <th className="text-center px-3 py-2.5 text-muted-foreground">
                    <span className="flex items-center justify-center gap-1"><UtensilsCrossed size={12} className="text-purple-500" /> Dinner</span>
                  </th>
                  <th className="text-left px-4 py-2.5 text-muted-foreground w-16">Day</th>
                  <th className="text-center px-3 py-2.5 text-muted-foreground">
                    <span className="flex items-center justify-center gap-1"><Coffee size={12} className="text-orange-500" /> Lunch</span>
                  </th>
                  <th className="text-center px-3 py-2.5 text-muted-foreground">
                    <span className="flex items-center justify-center gap-1"><UtensilsCrossed size={12} className="text-purple-500" /> Dinner</span>
                  </th>
                  <th className="text-left px-4 py-2.5 text-muted-foreground w-16">Day</th>
                  <th className="text-center px-3 py-2.5 text-muted-foreground">
                    <span className="flex items-center justify-center gap-1"><Coffee size={12} className="text-orange-500" /> Lunch</span>
                  </th>
                  <th className="text-center px-3 py-2.5 text-muted-foreground">
                    <span className="flex items-center justify-center gap-1"><UtensilsCrossed size={12} className="text-purple-500" /> Dinner</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: Math.ceil(customer.totalDays / 3) }, (_, row) =>
                  [row * 3, row * 3 + 1, row * 3 + 2].filter(i => i < customer.totalDays)
                ).map((group, rowIdx) => (
                  <tr key={rowIdx} className="border-t border-border hover:bg-muted/20 transition-colors">
                    {group.map(i => {
                      const past = i < activeDays;
                      const day  = attendance[i];
                      return (
                        <>
                          <td key={`d${i}`} className="px-4 py-2.5 text-muted-foreground">
                            <span className="text-xs">Day {i + 1}</span>
                          </td>
                          <td key={`l${i}`} className="px-3 py-2.5 text-center">
                            <MealToggle active={past && day.lunch} past={past} onClick={() => toggleMeal(i, "lunch")} meal="lunch" />
                          </td>
                          <td key={`dn${i}`} className="px-3 py-2.5 text-center">
                            <MealToggle active={past && day.dinner} past={past} onClick={() => toggleMeal(i, "dinner")} meal="dinner" />
                          </td>
                        </>
                      );
                    })}
                    {/* pad empty cols if row has fewer than 3 */}
                    {group.length < 3 && Array.from({ length: (3 - group.length) * 3 }).map((_, k) => <td key={`empty${k}`} />)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile compact grid */}
          <div className="sm:hidden px-4 py-4 space-y-2">
            <div className="grid grid-cols-[auto_1fr_1fr] gap-x-3 gap-y-0.5 text-xs text-muted-foreground mb-2 px-1">
              <span>Day</span>
              <span className="text-center flex items-center justify-center gap-1"><Coffee size={11} /> L</span>
              <span className="text-center flex items-center justify-center gap-1"><UtensilsCrossed size={11} /> D</span>
            </div>
            <div className="grid grid-cols-1 gap-1">
              {Array.from({ length: customer.totalDays }, (_, i) => {
                const past = i < activeDays;
                const day  = attendance[i];
                return (
                  <div key={i} className={`grid grid-cols-[auto_1fr_1fr] gap-x-3 items-center rounded-lg px-3 py-2 ${past ? "bg-muted/30" : "opacity-40"}`}>
                    <span className="text-xs text-muted-foreground w-12">Day {i + 1}</span>
                    <div className="flex justify-center">
                      <MealToggle active={past && day.lunch} past={past} onClick={() => toggleMeal(i, "lunch")} meal="lunch" />
                    </div>
                    <div className="flex justify-center">
                      <MealToggle active={past && day.dinner} past={past} onClick={() => toggleMeal(i, "dinner")} meal="dinner" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Payment */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-card rounded-xl shadow-sm border border-border p-5">
          <h3 className="text-foreground text-sm mb-4">Payment Details</h3>
          <div className="grid grid-cols-3 gap-3 mb-4">
            <PayCard label="Total Fees"    amount={customer.totalFees} color="text-foreground"  bg="bg-muted/50" />
            <PayCard label="Paid Amount"   amount={paidAmount}         color="text-[#10b981]"   bg="bg-green-50" />
            <PayCard label="Remaining"     amount={payRemaining}       color="text-destructive"  bg="bg-red-50" />
          </div>
          <div className="mb-4">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-muted-foreground">Payment Progress</span>
              <span className="text-foreground">{paidPct}%</span>
            </div>
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${paidPct}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="h-full rounded-full bg-[#10b981]"
              />
            </div>
            <div className="flex justify-between text-xs mt-1">
              <span className="text-[#10b981]">₹{paidAmount.toLocaleString("en-IN")} paid</span>
              <span className="text-destructive">₹{payRemaining.toLocaleString("en-IN")} due</span>
            </div>
          </div>
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <label className="text-xs text-muted-foreground mb-1 block">Update Paid Amount (₹)</label>
              <input
                type="number"
                value={paidInput}
                onChange={e => setPaidInput(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-muted rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground"
              />
            </div>
            <button
              onClick={() => { const p = Math.min(Math.max(0, Number(paidInput) || 0), customer.totalFees); setPaidAmount(p); setPaidInput(String(p)); }}
              className="px-4 py-2 bg-[#10b981] hover:bg-green-600 text-white text-xs rounded-lg transition-colors"
            >
              Update
            </button>
          </div>
        </motion.div>

        {/* Notes */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="bg-card rounded-xl shadow-sm border border-border p-5">
          <h3 className="text-foreground text-sm mb-3">Remarks / Notes</h3>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={3}
            placeholder="Add notes about this customer..."
            className="w-full px-3 py-2.5 text-xs bg-muted rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground placeholder:text-muted-foreground resize-none"
          />
        </motion.div>

        {/* Actions */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="flex flex-wrap gap-2 pb-8">
          <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-blue-700 text-white text-xs rounded-xl transition-colors">
            <Save size={14} /> Save Changes
          </button>
          <button onClick={() => setEditMode(e => !e)} className="flex items-center gap-2 px-4 py-2.5 bg-muted hover:bg-accent text-foreground text-xs rounded-xl border border-border transition-colors">
            <Edit2 size={14} /> {editMode ? "Cancel Edit" : "Edit Customer"}
          </button>
          <button onClick={() => onDelete(customer.id)} className="flex items-center gap-2 px-4 py-2.5 bg-red-50 hover:bg-red-100 text-destructive text-xs rounded-xl border border-red-100 transition-colors">
            <Trash2 size={14} /> Delete Customer
          </button>
        </motion.div>
      </main>
    </div>
  );
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function MealToggle({ active, past, onClick, meal }: { active: boolean; past: boolean; onClick: () => void; meal: "lunch" | "dinner" }) {
  const isLunch = meal === "lunch";
  return (
    <button
      onClick={onClick}
      disabled={!past}
      title={!past ? "Future day" : active ? "Present — click to mark absent" : "Absent — click to mark present"}
      className={`
        inline-flex items-center justify-center gap-1 px-2 py-1 rounded-md text-xs transition-all
        ${!past ? "bg-muted text-muted-foreground opacity-50 cursor-not-allowed" : ""}
        ${past && active  ? (isLunch ? "bg-orange-100 text-orange-700 hover:bg-orange-200" : "bg-purple-100 text-purple-700 hover:bg-purple-200") : ""}
        ${past && !active ? "bg-red-50 text-red-500 hover:bg-red-100" : ""}
      `}
    >
      {!past ? (
        <span className="text-[10px]">{isLunch ? "L" : "D"}</span>
      ) : active ? (
        <>
          <CheckCircle2 size={11} />
          <span className="text-[10px]">{isLunch ? "L" : "D"}</span>
        </>
      ) : (
        <>
          <XCircle size={11} />
          <span className="text-[10px]">{isLunch ? "L" : "D"}</span>
        </>
      )}
    </button>
  );
}

function SummaryTile({ label, value, icon, bg, textColor }: { label: string; value: string; icon: React.ReactNode; bg: string; textColor: string }) {
  return (
    <div className={`${bg} px-4 py-3 col-span-1`}>
      <div className="flex items-center gap-1.5 mb-1">{icon}<span className="text-xs text-muted-foreground">{label}</span></div>
      <p className={`${textColor} text-sm`}>{value}</p>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="text-muted-foreground mt-0.5 shrink-0">{icon}</span>
      <div>
        <p className="text-muted-foreground text-xs">{label}</p>
        <p className="text-foreground text-xs">{value}</p>
      </div>
    </div>
  );
}

function EditField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="text-xs text-muted-foreground mb-1 block">{label}</label>
      <input type="text" value={value} onChange={e => onChange(e.target.value)} className="w-full px-3 py-2 text-xs bg-muted rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 text-foreground" />
    </div>
  );
}

function PayCard({ label, amount, color, bg }: { label: string; amount: number; color: string; bg: string }) {
  return (
    <div className={`${bg} rounded-lg p-3`}>
      <p className="text-muted-foreground text-xs mb-1">{label}</p>
      <p className={`${color} text-sm`}>₹{amount.toLocaleString("en-IN")}</p>
    </div>
  );
}
