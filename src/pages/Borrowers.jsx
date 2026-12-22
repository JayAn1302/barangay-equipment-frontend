import { useEffect, useState, useContext } from "react";
import {
    getBorrowers,
    createBorrower,
    updateBorrower,
    deleteBorrower
} from "../services/borrowerService";
import BorrowerModal from "../components/Borrowers/BorrowerModal";
import toast from "react-hot-toast";
import BorrowerHeader from "../components/Borrowers/BorrowerHeader";
import BorrowerSearch from "../components/Borrowers/BorrowerSearch";
import BorrowerTable from "../components/Borrowers/BorrowerTable";
import DeleteBorrowerModal from "../components/Borrowers/DeleteBorrowerModal";
import BorrowingHistoryModal from "../components/Borrowers/BorrowingHistoryModal";

export default function Borrowers() {

    const [borrowers, setBorrowers] = useState([]);
    const [openModal, setOpenModal] = useState(false);
    const [selectedBorrower, setSelectedBorrower] = useState(null);
    const [deleteModal, setDeleteModal] = useState(false);
    const [deleteItem, setDeleteItem] = useState(null);
    const [search, setSearch] = useState("");
    const [historyBorrower, setHistoryBorrower] = useState(null);
    const filteredBorrowers = borrowers.filter(item =>
    item.fullName.toLowerCase().includes(search.toLowerCase())
);

    useEffect(() => {

        loadBorrowers();

    }, []);

    async function loadBorrowers() {

        try {

            const data = await getBorrowers();

            setBorrowers(data);

        }

        catch (error) {

            console.log(error);

        }

    }

    async function handleSave(data) {

    try {

        if (selectedBorrower) {

            await updateBorrower(selectedBorrower.id, data);

            toast.success("Borrower updated successfully!");

        }

        else {

            await createBorrower(data);

            toast.success("Borrower added successfully!");

        }

        setOpenModal(false);

        setSelectedBorrower(null);

        loadBorrowers();

    }

    catch (error) {

    console.log(error);

    toast.error(getErrorMessage(error, "Failed to save borrower."));

}

}

async function handleDelete(id) {

    try {

        await deleteBorrower(id);

        toast.success("Borrower deleted successfully!");

        setDeleteModal(false);

        setDeleteItem(null);

        loadBorrowers();

    }

    catch (error) {

    console.log(error);

    toast.error(getErrorMessage(error, "Failed to delete borrower."));

}

}


    return (

        <div className="space-y-6">

            <BorrowerHeader
                onAdd={() => setOpenModal(true)}
            />

            <BorrowerSearch
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            <BorrowerTable
                borrowers={filteredBorrowers}
                onHistory={setHistoryBorrower}
                onEdit={(item) => {

                    setSelectedBorrower(item);

                    setOpenModal(true);

                }}
               onDelete={(item) => {

                    setDeleteItem(item);

                    setDeleteModal(true);

                }}
            />

            {historyBorrower && (
                <BorrowingHistoryModal
                    borrower={historyBorrower}
                    onClose={() => setHistoryBorrower(null)}
                />
            )}

            <BorrowerModal

                open={openModal}

                borrower={selectedBorrower}

                onClose={() => {

                    setOpenModal(false);

                    setSelectedBorrower(null);

                }}

                onSave={handleSave}

            />

            <DeleteBorrowerModal

    open={deleteModal}

    borrower={deleteItem}

    onClose={() => {

        setDeleteModal(false);

        setDeleteItem(null);

    }}

    onDelete={handleDelete}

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