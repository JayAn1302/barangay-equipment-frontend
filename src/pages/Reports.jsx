import { useEffect, useState, useContext } from "react";

import {
    getBorrowingReport,
    getEquipmentReport,
    getOverdueReport
} from "../services/reportService";
import ReportStats from "../components/Reports/ReportStats";
import ReportHeader from "../components/Reports/ReportHeader";
import ReportTabs from "../components/Reports/ReportTabs";
import ReportTable from "../components/Reports/ReportTable";
import { generatePdf } from "../utils/pdfGenerator";
import { FileDown, Printer } from "lucide-react";


export default function Reports() {

    const [activeTab, setActiveTab] = useState("borrowings");

    const [loaded, setLoaded] = useState({ type: null, rows: [] });
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [search, setSearch] = useState("");
   

    useEffect(() => {

        // Ignore a slow response if the user already switched tabs
        let ignore = false;

        async function loadReports() {

            let data = [];

            try {

                if (activeTab === "borrowings") {

                    data = await getBorrowingReport();

                }

                else if (activeTab === "equipment") {

                    data = await getEquipmentReport();

                }

                else {

                    data = await getOverdueReport();

                }

            }

            catch (error) {

                console.log(error);

            }

            if (!ignore) setLoaded({ type: activeTab, rows: data });

        }

        loadReports();

        return () => { ignore = true; };

    }, [activeTab]);

    // Never show one tab's rows under another tab
    const loading = loaded.type !== activeTab;
    const reports = loading ? [] : loaded.rows;

    const invalidRange = fromDate !== "" && toDate !== "" && fromDate > toDate;

    // Borrow Date filter (Borrowings tab only). Both dates are included.
    const visibleReports =
        activeTab !== "borrowings"
            ? reports
            : invalidRange
                ? []
                : reports.filter(item =>
                    (!fromDate || item.borrowDate >= fromDate) &&
                    (!toDate || item.borrowDate <= toDate)
                );

    function handleExport() {

    if (activeTab === "borrowings") {

        generatePdf(

            "Borrowing Report",

            [
                "Reference",
                "Borrower",
                "Equipment",
                "Quantity",
                "Borrow Date",
                "Expected Return",
                "Status"
            ],

            visibleReports.map(item => [

                item.referenceNo,

                item.borrower,

                item.equipment,

                item.quantity,

                item.borrowDate,

                item.expectedReturnDate,

                item.status

            ])

        );

    }

    else if (activeTab === "equipment") {

        generatePdf(

            "Equipment Report",

            [
                "Equipment",
                "Category",
                "Total",
                "Available",
                "Borrowed",
                "Status"
            ],

            visibleReports.map(item => [

                item.equipment,

                item.category,

                item.totalQuantity,

                item.availableQuantity,

                item.borrowedQuantity,

                item.status

            ])

        );

    }

    else {

        generatePdf(

            "Overdue Report",

            [
                "Reference",
                "Borrower",
                "Equipment",
                "Quantity",
                "Due Date",
                "Days Overdue"
            ],

            visibleReports.map(item => [

                item.referenceNo,

                item.borrower,

                item.equipment,

                item.quantity,

                item.dueDate,

                item.daysOverdue

            ])

        );

    }

}
function handlePrint() {

    if (activeTab === "borrowings") {

        generatePdf(
            "Borrowing Report",
            [
                "Reference",
                "Borrower",
                "Equipment",
                "Quantity",
                "Borrow Date",
                "Expected Return",
                "Status"
            ],
            reports.map(item => [
                item.referenceNo,
                item.borrower,
                item.equipment,
                item.quantity,
                item.borrowDate,
                item.expectedReturnDate,
                item.status
            ]),
            true
        );

    }

    else if (activeTab === "equipment") {

        generatePdf(
            "Equipment Report",
            [
                "Equipment",
                "Category",
                "Total",
                "Available",
                "Borrowed",
                "Status"
            ],
            reports.map(item => [
                item.equipment,
                item.category,
                item.totalQuantity,
                item.availableQuantity,
                item.borrowedQuantity,
                item.status
            ]),
            true
        );

    }

    else {

        generatePdf(
            "Overdue Report",
            [
                "Reference",
                "Borrower",
                "Equipment",
                "Quantity",
                "Due Date",
                "Days Overdue"
            ],
            reports.map(item => [
                item.referenceNo,
                item.borrower,
                item.equipment,
                item.quantity,
                item.dueDate,
                item.daysOverdue
            ]),
            true
        );

    }

}

    return (

        <div className="space-y-6">

            <ReportHeader />

            <ReportStats
    reports={visibleReports}
    activeTab={activeTab}
/>

            <ReportTabs

                activeTab={activeTab}

                onChange={setActiveTab}

            />

            {activeTab === "borrowings" && (

                <div className="fade-up flex flex-wrap items-end gap-3">

                    <label className="text-sm font-semibold text-ink">
                        Borrow Date from
                        <input
                            type="date"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                            className="mt-1 block rounded-xl border border-line bg-surface px-3 py-2 text-sm font-normal"
                        />
                    </label>

                    <label className="text-sm font-semibold text-ink">
                        to
                        <input
                            type="date"
                            value={toDate}
                            onChange={(e) => setToDate(e.target.value)}
                            className="mt-1 block rounded-xl border border-line bg-surface px-3 py-2 text-sm font-normal"
                        />
                    </label>

                    {(fromDate || toDate) && (
                        <button
                            onClick={() => { setFromDate(""); setToDate(""); }}
                            className="rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-ground"
                        >
                            Clear dates
                        </button>
                    )}

                    {invalidRange && (
                        <p className="pb-2 text-sm font-semibold text-red-600">
                            Please choose a valid range: the start date is after the end date.
                        </p>
                    )}

                </div>

            )}

            <div className="flex justify-end">
                

                <div className="flex justify-end gap-3">

                <div className="flex items-center gap-3">

    <button
        onClick={handleExport}
        disabled={loading || (activeTab === "borrowings" && invalidRange)}
        className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-ink shadow-sm transition-all hover:border-royal hover:bg-ground"
    >
        <FileDown
            size={17}
            className="text-navy"
        />

        Export PDF

    </button>

    <button
        onClick={handlePrint}
        className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-royal active:translate-y-px"
    >
        <Printer size={17} />

        Print

    </button>

</div>
            </div>

            </div>

            {loading ? (

                <div className="rounded-2xl border border-line bg-surface p-12 text-center text-sm text-muted">
                    Loading records...
                </div>

            ) : (

                <ReportTable

                    activeTab={activeTab}

                    reports={visibleReports}

                />

            )}

        </div>

    );

}