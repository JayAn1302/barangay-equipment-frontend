import { useEffect, useState, useContext } from "react";
import { useSearchParams } from "react-router-dom";

import {
    getBorrowings,
    createBorrowing,
    returnBorrowing,
    extendBorrowing,
     deleteBorrowing
} from "../services/borrowingService";

import ReturnEquipmentModal from "../components/Borrowings/ReturnEquipmentModal";
import ExtendBorrowingModal from "../components/Borrowings/ExtendBorrowingModal";

import { getBorrowers } from "../services/borrowerService";
import { getEquipments } from "../services/equipmentService";

import BorrowingModal from "../components/Borrowings/BorrowingModal";

import toast from "react-hot-toast";

import BorrowingHeader from "../components/Borrowings/BorrowingHeader";
import BorrowingSearch from "../components/Borrowings/BorrowingSearch";
import BorrowingTable from "../components/Borrowings/BorrowingTable";
import BorrowingStats from "../components/Borrowings/BorrowingStats";


export default function Borrowings() {

    const [borrowings, setBorrowings] = useState([]);
    const [openModal, setOpenModal] = useState(false);
    const [returnModal, setReturnModal] = useState(false);
    const [extendModal, setExtendModal] = useState(false);
    const [selectedBorrowing, setSelectedBorrowing] = useState(null);
    const [borrowers, setBorrowers] = useState([]);
    const [equipments, setEquipments] = useState([]);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [searchParams, setSearchParams] = useSearchParams();

    useEffect(() => {

        const id = searchParams.get("id");

        if (!id) return;

        const match = borrowings.find(b => String(b.id) === id);

        if (!match) return;

        setSearch(match.referenceNo);
        setStatusFilter("All");
        setSearchParams({}, { replace: true });

    }, [searchParams, borrowings, setSearchParams]);

    useEffect(() => {

    loadBorrowings();

    loadBorrowers();

    loadEquipments();

}, []);

    async function loadBorrowings() {

        try {

            const data = await getBorrowings();

            setBorrowings(data);

        }

        catch (error) {

            console.log(error);

        }

    }

    async function loadBorrowers() {

    try {

        const data = await getBorrowers();

        setBorrowers(data);

    }

    catch (error) {

        console.log(error);

    }

}

async function loadEquipments() {

    try {

        const data = await getEquipments();

        setEquipments(data);

    }

    catch (error) {

        console.log(error);

    }

}

const [saving, setSaving] = useState(false);

async function handleSave(data) {

    if (saving) return;

    setSaving(true);

    try {

        await createBorrowing(data);

        toast.success("Borrowing created successfully!");

        setOpenModal(false);

        loadBorrowings();

    }
    catch (error) {

        toast.error(getErrorMessage(error, "Failed to save borrowing."));

    }
    finally {

        setSaving(false);

    }
}

async function handleReturn(data) {

    try {

        await returnBorrowing(selectedBorrowing.id, data);

        toast.success("Equipment returned successfully!");

        setReturnModal(false);

        setSelectedBorrowing(null);

        loadBorrowings();

        // Refresh equipment list for future borrowings
        loadEquipments();

    }

    catch (error) {

        console.log(error);

        toast.error(getErrorMessage(error, "Failed to return equipment."));

    }

}

async function handleExtend(data) {

    try {

        await extendBorrowing(selectedBorrowing.id, data);

        toast.success("Return date extended!");

        setExtendModal(false);

        setSelectedBorrowing(null);

        loadBorrowings();

    }

    catch (error) {

        toast.error(getErrorMessage(error, "Failed to extend return date."));

    }

}

async function handleDelete(id) {

    if (!window.confirm("Delete this borrowing record?")) return;

    try {

        await deleteBorrowing(id);

        toast.success("Borrowing deleted successfully!");

        loadBorrowings();

    }
    catch (error) {

       toast.error(getErrorMessage(error, "Failed to delete borrowing."));
    }

}

    const filteredBorrowings = borrowings.filter(item => {

    const keyword = search.toLowerCase();

    const matchesSearch =
    item.borrowerName.toLowerCase().includes(keyword) ||

    item.items?.some(i =>
        i.equipmentName.toLowerCase().includes(keyword)
    ) ||

    item.referenceNo
        .toLowerCase()
        .includes(keyword) ||

    item.status.toLowerCase().includes(keyword);

    const matchesStatus =
        statusFilter === "All" ||
        item.status === statusFilter;

    return matchesSearch && matchesStatus;

});

    return (

        <div className="space-y-7">

            <BorrowingHeader
                onAdd={() => setOpenModal(true)}
            />

            <BorrowingStats
                borrowings={filteredBorrowings}
            />

            <BorrowingSearch
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                status={statusFilter}
                onStatusChange={(e) => setStatusFilter(e.target.value)}
            />

            <BorrowingTable
                borrowings={filteredBorrowings}
                onReturn={(item) => {

                    setSelectedBorrowing(item);

                    setReturnModal(true);

                }}
                onExtend={(item) => {

                    setSelectedBorrowing(item);

                    setExtendModal(true);

                }}
                onDelete={handleDelete}
            />

            <BorrowingModal

                open={openModal}

                onClose={() => setOpenModal(false)}

                onSave={handleSave}

                borrowers={borrowers}

                equipments={equipments}

                saving={saving}

            />

            <ExtendBorrowingModal

                open={extendModal}

                borrowing={selectedBorrowing}

                onClose={() => {

                    setExtendModal(false);

                    setSelectedBorrowing(null);

                }}

                onSave={handleExtend}

            />

            <ReturnEquipmentModal

                open={returnModal}

                borrowing={selectedBorrowing}

                onClose={() => {

                    setReturnModal(false);

                    setSelectedBorrowing(null);

                }}

                onSave={handleReturn}

            />

        </div>

       );

}

function getErrorMessage(error, fallback) {
    const data = error.response?.data;

    if (!data) return fallback;
    if (typeof data === "string") return data;
    if (data.message) return data.message;
    if (data.title) return data.title;

    if (data.errors) {
        const firstField = Object.values(data.errors)[0];
        if (Array.isArray(firstField) && firstField.length > 0) {
            return firstField[0];
        }
    }

    return fallback;
}