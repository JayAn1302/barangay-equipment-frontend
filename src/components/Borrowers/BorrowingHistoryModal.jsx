import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { getBorrowings } from "../../services/borrowingService";

export default function BorrowingHistoryModal({ borrower, onClose }) {

    const [history, setHistory] = useState(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {

        getBorrowings()
            .then(data =>
                // Match by ID so borrowers with the same name stay separate
                setHistory(data.filter(item => item.borrowerId === borrower.id))
            )
            .catch(error => {
                console.log(error);
                setFailed(true);
            });

    }, [borrower.id]);

    return (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

            <div className="max-h-[80vh] w-full max-w-3xl overflow-auto rounded-3xl border border-line bg-surface p-6 shadow-2xl">

                <div className="mb-4 flex items-start justify-between">

                    <div>
                        <h2 className="text-lg font-semibold text-navy">Borrowing history</h2>
                        <p className="text-sm text-muted">{borrower.fullName} · {borrower.address}</p>
                    </div>

                    <button onClick={onClose} aria-label="Close" className="text-muted hover:text-navy">
                        <X size={20} />
                    </button>

                </div>

                {failed ? (
                    <p className="py-8 text-center text-sm text-red-600">Could not load the history.</p>
                ) : history === null ? (
                    <p className="py-8 text-center text-sm text-muted">Loading...</p>
                ) : history.length === 0 ? (
                    <p className="py-8 text-center text-sm text-muted">This borrower has no loans yet.</p>
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-line text-left text-xs uppercase tracking-wider text-muted">
                                <th className="py-2 pr-4">Reference</th>
                                <th className="py-2 pr-4">Equipment</th>
                                <th className="py-2 pr-4">Expected Return</th>
                                <th className="py-2">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {history.map(item => (
                                <tr key={item.id} className="border-b border-line last:border-0">
                                    <td className="py-3 pr-4 font-semibold text-navy">{item.referenceNo}</td>
                                    <td className="py-3 pr-4">
                                        {item.items?.map(i => i.equipmentName).join(", ")}
                                    </td>
                                    <td className="py-3 pr-4">{item.expectedReturnDate}</td>
                                    <td className="py-3">{item.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}

            </div>

        </div>

    );

}
