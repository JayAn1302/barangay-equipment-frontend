import { useEffect, useState } from "react";
import { X, CalendarPlus } from "lucide-react";

function toDateString(d) {
    return d.toISOString().split("T")[0];
}

export default function ExtendBorrowingModal({
    open,
    borrowing,
    onClose,
    onSave,
}) {
    const [newReturnDate, setNewReturnDate] = useState("");
    const [reason, setReason] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        if (open) {
            setNewReturnDate("");
            setReason("");
            setError("");
        }
    }, [open, borrowing]);

    if (!open || !borrowing) return null;

    // Earliest allowed date: the day after today and after the current due date
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const current = new Date(borrowing.expectedReturnDate);
    current.setDate(current.getDate() + 1);

    const minDate = toDateString(current > tomorrow ? current : tomorrow);

    const inputCls =
        "w-full rounded-[10px] border border-line bg-ground px-3 py-2.5 text-sm outline-none transition focus:border-royal focus:ring-2 focus:ring-royal/15";

    function handleSubmit() {
        if (!newReturnDate) {
            setError("Please choose a new return date.");
            return;
        }

        if (newReturnDate < minDate) {
            setError("New return date must be after today and after the current return date.");
            return;
        }

        setError("");
        onSave({ newReturnDate, reason: reason.trim() || null });
    }

    return (
        <div className="fixed inset-0 z-50 grid place-items-center p-4">

            <div
                className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
                onClick={onClose}
            />

            <div className="animate-modal relative flex w-full max-w-[480px] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">

                <div className="flex items-start justify-between border-b border-line px-6 py-4">

                    <div className="flex items-start gap-3">

                        <div className="grid h-9 w-9 place-items-center rounded-lg bg-gold/12 text-goldink">
                            <CalendarPlus className="h-5 w-5" />
                        </div>

                        <div>
                            <h2 className="font-serif text-lg font-semibold">
                                Extend Return Date
                            </h2>
                            <p className="text-xs text-muted">
                                {borrowing.referenceNo} &middot; {borrowing.borrowerName}
                            </p>
                        </div>

                    </div>

                    <button
                        onClick={onClose}
                        className="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-ground hover:text-ink"
                    >
                        <X className="h-4 w-4" />
                    </button>

                </div>

                <div className="space-y-4 px-6 py-5">

                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-muted">
                            Current Return Date
                        </label>
                        <input
                            className={inputCls}
                            value={borrowing.expectedReturnDate}
                            disabled
                            readOnly
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-muted">
                            New Return Date
                        </label>
                        <input
                            type="date"
                            className={inputCls}
                            min={minDate}
                            value={newReturnDate}
                            onChange={(e) => setNewReturnDate(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-muted">
                            Reason (optional)
                        </label>
                        <input
                            className={inputCls}
                            placeholder="e.g. Event was moved"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                        />
                    </div>

                    {error && (
                        <p className="text-sm text-red-600">{error}</p>
                    )}

                </div>

                <div className="flex justify-end gap-2 border-t border-line px-6 py-4">

                    <button
                        onClick={onClose}
                        className="rounded-lg border border-line px-4 py-2 text-sm"
                    >
                        Cancel
                    </button>

                    <button
                        onClick={handleSubmit}
                        className="rounded-lg bg-navy px-4 py-2 text-sm font-medium text-white"
                    >
                        Extend
                    </button>

                </div>

            </div>

        </div>
    );
}
