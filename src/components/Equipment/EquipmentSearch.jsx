import { Search } from "lucide-react";

export default function EquipmentSearch({ value, onChange, status, onStatusChange }) {
    return (
        <div className="fade-up flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface p-2">
            <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                    type="text"
                    placeholder="Search equipment…"
                    value={value}
                    onChange={onChange}
                    className="w-full rounded-xl bg-transparent py-2.5 pl-9 pr-3 text-sm outline-none placeholder:text-muted/70"
                />
            </div>
            <select
                value={status}
                onChange={onStatusChange}
                aria-label="Filter by status"
                className="rounded-xl border border-line bg-surface px-3 py-2 text-sm outline-none"
            >
                <option value="All">All statuses</option>
                <option value="Available">Available</option>
                <option value="Unavailable">Unavailable</option>
                <option value="Under Maintenance">Under Maintenance</option>
            </select>
        </div>
    );
}