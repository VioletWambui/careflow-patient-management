
// ===================================
// CAREFLOW - PATIENT UTILITIES
// Shared helper functions for the dashboard
// Demo data only. Do not use real patient records.
// ===================================

// ===================================
// 1. GENERATE UNIQUE PATIENT IDs
// ===================================

function generatePatientID(patients) {
    const records = Array.isArray(patients) ? patients : [];

    const highestNumber = records.reduce((highest, patient) => {
        const match = String(patient.id ?? "").match(/^PT-(\d+)$/);
        return match ? Math.max(highest, Number(match[1])) : highest;
    }, 0);

    return `PT-${String(highestNumber + 1).padStart(3, "0")}`;
}

// ===================================
// 2. COUNT PATIENTS BY STATUS
// ===================================

function countByStatus(patients, status) {
    if (!Array.isArray(patients)) {
        return 0;
    }

    const targetStatus = String(status ?? "")
        .trim()
        .toLowerCase();

    return patients.filter(patient => {
        return String(patient.status ?? "")
            .trim()
            .toLowerCase() === targetStatus;
    }).length;
}

// ===================================
// 3. SEARCH AND FILTER PATIENTS
// ===================================

function matchesFilters(patient, searchTerm, selectedStatus) {
    if (!patient || typeof patient !== "object") {
        return false;
    }

    const search = String(searchTerm ?? "")
        .trim()
        .toLowerCase();

    const statusFilter = String(selectedStatus ?? "all")
        .trim()
        .toLowerCase();

    // Check whether the patient matches the selected status
    const matchesStatus =
        statusFilter === "" ||
        statusFilter === "all" ||
        String(patient.status ?? "").trim().toLowerCase() === statusFilter;

    if (!matchesStatus) {
        return false;
    }

    // Search across the patient's available information
    const searchableFields = [
        patient.id,
        patient.name,
        patient.age,
        patient.gender,
        patient.phone,
        patient.status
    ];

    const matchesSearch = searchableFields.some(value =>
        String(value ?? "").toLowerCase().includes(search)
    );

    return matchesSearch;
}

