import React from "react";
import { useAppDispatch } from "@/store/index"; 
import { advanceOrderStatus, setOrderStatus } from "../../store/slices/adminSlice";
import { ORDER_FLOW } from "../../types/Admin";
import type { OrderStatus } from "../../types/Admin";

interface Props {
  orderId: string;
  currentStatus: OrderStatus;
  compact?: boolean; // smaller version for table rows
}

const StatusStepper: React.FC<Props> = ({ orderId, currentStatus, compact = false }) => {
  const dispatch = useAppDispatch();

  const isCancelled = currentStatus === "cancelled";
  const currentStep = ORDER_FLOW.findIndex((s) => s.status === currentStatus);
  const isComplete  = currentStatus === "delivered";
  const canAdvance  = !isCancelled && !isComplete;

  if (compact) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{
          padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600,
          color: isCancelled ? "#ef4444" : ORDER_FLOW[Math.max(currentStep, 0)]?.color ?? "#888",
          background: isCancelled ? "#fee2e2" : ORDER_FLOW[Math.max(currentStep, 0)]?.bg ?? "#f5f5f5",
        }}>
          {isCancelled ? "Cancelled" : ORDER_FLOW[Math.max(currentStep, 0)]?.label}
        </span>
        {canAdvance && (
          <button
            onClick={() => dispatch(advanceOrderStatus(orderId))}
            title={`Advance to: ${ORDER_FLOW[currentStep + 1]?.label}`}
            style={{
              padding: "3px 8px", borderRadius: 6, fontSize: 11, fontWeight: 700,
              background: "#6366f1", color: "#fff", border: "none", cursor: "pointer",
            }}
          >
            → {ORDER_FLOW[currentStep + 1]?.label}
          </button>
        )}
        {canAdvance && (
          <button
            onClick={() => dispatch(setOrderStatus({ id: orderId, status: "cancelled" }))}
            title="Cancel order"
            style={{ padding: "3px 8px", borderRadius: 6, fontSize: 11, fontWeight: 700, background: "#fee2e2", color: "#ef4444", border: "none", cursor: "pointer" }}
          >
            ✕
          </button>
        )}
      </div>
    );
  }

  // ── Full stepper ────────────────────────────────────────────────────────────
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Step track */}
      <div style={{ display: "flex", alignItems: "center" }}>
        {ORDER_FLOW.map((step, i) => {
          const done    = currentStep >= i;
          const active  = currentStep === i && !isCancelled;
          const isLast  = i === ORDER_FLOW.length - 1;

          return (
            <React.Fragment key={step.status}>
              {/* Circle */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: "50%",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 20,
                  background: isCancelled
                    ? (i <= currentStep ? "#fee2e2" : "#f5f5f5")
                    : done ? step.bg : "#f5f5f5",
                  border: `2px solid ${active ? step.color : done && !isCancelled ? step.color : "#e5e5e5"}`,
                  boxShadow: active ? `0 0 0 4px ${step.color}22` : "none",
                  transition: "all 0.3s ease",
                }}>
                  {isCancelled && i <= currentStep ? "✕" : done ? step.icon : "○"}
                </div>
                <span style={{
                  fontSize: 11, fontWeight: done ? 700 : 500,
                  color: isCancelled ? "#ef4444" : done ? step.color : "#bbb",
                  whiteSpace: "nowrap",
                }}>
                  {step.label}
                </span>
              </div>

              {/* Connector line */}
              {!isLast && (
                <div style={{
                  flex: 1, height: 3, margin: "0 4px", marginBottom: 22,
                  borderRadius: 2,
                  background: isCancelled
                    ? "#fee2e2"
                    : currentStep > i ? ORDER_FLOW[i].color : "#e5e5e5",
                  transition: "background 0.4s ease",
                }} />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Action buttons */}
      {!isCancelled && !isComplete && (
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={() => dispatch(advanceOrderStatus(orderId))}
            style={{
              flex: 1, padding: "11px", borderRadius: 10,
              background: "linear-gradient(135deg, #6366f1, #818cf8)",
              color: "#fff", fontWeight: 700, fontSize: 14,
              border: "none", cursor: "pointer",
              boxShadow: "0 4px 14px rgba(99,102,241,0.3)",
            }}
          >
            ✓ Mark as {ORDER_FLOW[currentStep + 1]?.label}
          </button>
          <button
            onClick={() => dispatch(setOrderStatus({ id: orderId, status: "cancelled" }))}
            style={{
              padding: "11px 20px", borderRadius: 10,
              background: "#fee2e2", color: "#ef4444",
              fontWeight: 700, fontSize: 14, border: "none", cursor: "pointer",
            }}
          >
            Cancel Order
          </button>
        </div>
      )}

      {isComplete && (
        <div style={{ padding: "12px 16px", borderRadius: 10, background: "#d1fae5", color: "#059669", fontWeight: 700, fontSize: 14, textAlign: "center" }}>
          ✅ Order delivered successfully
        </div>
      )}

      {isCancelled && (
        <div style={{ padding: "12px 16px", borderRadius: 10, background: "#fee2e2", color: "#ef4444", fontWeight: 700, fontSize: 14, textAlign: "center" }}>
          ✕ Order was cancelled
        </div>
      )}
    </div>
  );
};

export default StatusStepper;