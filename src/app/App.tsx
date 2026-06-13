import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Dashboard, INITIAL_CUSTOMERS } from "./components/Dashboard";
import type { Customer } from "./components/Dashboard";
import { CustomerDetail } from "./components/CustomerDetail";
import { AddCustomerModal } from "./components/AddCustomerModal";

type View = "dashboard" | "detail";

export default function App() {
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [view, setView] = useState<View>("dashboard");
  const [selected, setSelected] = useState<Customer | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const handleSelectCustomer = (c: Customer) => {
    setSelected(c);
    setView("detail");
  };

  const handleBack = () => {
    setView("dashboard");
    setSelected(null);
  };

  const handleUpdate = (updated: Customer) => {
    setCustomers(prev => prev.map(c => c.id === updated.id ? updated : c));
    setSelected(updated);
  };

  const handleDelete = (id: number) => {
    setCustomers(prev => prev.filter(c => c.id !== id));
    setView("dashboard");
    setSelected(null);
  };

  const handleAdd = (c: Customer) => {
    setCustomers(prev => [...prev, c]);
  };

  const nextId = customers.length > 0 ? Math.max(...customers.map(c => c.id)) + 1 : 1;

  // Sync selected with latest customer data
  const liveSelected = selected ? customers.find(c => c.id === selected.id) ?? selected : null;

  return (
    <div className="size-full">
      <AnimatePresence mode="wait">
        {view === "dashboard" && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            <Dashboard
              customers={customers}
              setCustomers={setCustomers}
              onSelectCustomer={handleSelectCustomer}
              onAddCustomer={() => setAddOpen(true)}
            />
          </motion.div>
        )}

        {view === "detail" && liveSelected && (
          <motion.div
            key="detail"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
          >
            <CustomerDetail
              customer={liveSelected}
              onBack={handleBack}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AddCustomerModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onAdd={handleAdd}
        nextId={nextId}
      />
    </div>
  );
}
