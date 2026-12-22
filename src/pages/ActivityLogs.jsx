import { useEffect, useState } from "react";

import { getActivityLogs } from "../services/activityLogService";

import ActivityHeader from "../components/ActivityLogs/ActivityHeader";
import ActivitySearch from "../components/ActivityLogs/ActivitySearch";
import ActivityTable from "../components/ActivityLogs/ActivityTable";

export default function ActivityLogs() {

    const [logs, setLogs] = useState([]);
    const [search, setSearch] = useState("");
    const [moduleFilter, setModuleFilter] = useState("All");

    useEffect(() => {
        loadLogs();
    }, []);

    async function loadLogs() {

        try {

            const data = await getActivityLogs();

            setLogs(data);

        } catch (error) {

            console.error(error);

        }

    }

    // Choices come from the logs themselves
    const modules = [...new Set(logs.map(log => log.module))].sort();

    const filteredLogs = logs.filter(log =>

        (moduleFilter === "All" || log.module === moduleFilter) && (

        log.fullName.toLowerCase().includes(search.toLowerCase()) ||

        log.role.toLowerCase().includes(search.toLowerCase()) ||

        log.module.toLowerCase().includes(search.toLowerCase()) ||

        log.action.toLowerCase().includes(search.toLowerCase())

        )

    );

    return (

        <div className="space-y-6">

            <ActivityHeader />

            <ActivitySearch

                value={search}

                onChange={(e) => setSearch(e.target.value)}

            />

            <select
                value={moduleFilter}
                onChange={(e) => setModuleFilter(e.target.value)}
                aria-label="Filter by module"
                className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm outline-none"
            >
                <option value="All">All modules</option>
                {modules.map(name => (
                    <option key={name} value={name}>{name}</option>
                ))}
            </select>

            <ActivityTable

                logs={filteredLogs}

            />

        </div>

    );

}