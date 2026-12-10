// ===================================
// CAREFLOW - PATIENT MANAGEMENT
// Requires js/patientUtils.js to be loaded first
// NOTE: demo data only. Never store real patient records in localStorage.
// ===================================

// Get HTML elements
const searchInput = document.getElementById("patient-search");
const statusFilter = document.getElementById("patient-status");
const patientCount = document.querySelector(".patient-count");
const addPatientButton = document.getElementById("add-patient-button");
const patientFormContainer = document.getElementById("patient-form-container");
const patientForm = document.getElementById("patient-form");
const cancelPatientButton = document.getElementById("cancel-patient");
const patientTableBody = document.querySelector(".patient-table tbody");
const patientFormTitle = document.getElementById("patient-form-title");
const savePatientButton = document.getElementById("save-patient-button");
const statTotalPatients = document.getElementById("stat-total-patients");
const statActivePatients = document.getElementById("stat-active-patients");

const STORAGE_KEY = "careflowPatients";
const DATA_URL = "data/patients.json";

let patients = [];
let editingPatientId = null;

// ===================================
// 1. LOAD AND SAVE PATIENT RECORDS
// ===================================

// Load saved records from localStorage, otherwise fetch the JSON file
async function loadPatients() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved !== null) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed) && parsed.length > 0) {
                return parsed;
            }
        }
    } catch (error) {
        console.error("Could not read saved records:", error);
    }

    try {
        const response = await fetch(DATA_URL);
        if (!response.ok) {
            throw new Error(`Failed to load patients (${response.status})`);
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Fetch error:", error);
        return []; // Prevents the app from crashing on load
    }
}

// Save records to browser storage
function savePatients() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
    } catch (error) {
        console.error("Could not save patient records:", error);
        alert("Unable to save records. Please check your browser storage.");
    }
}

// ===================================
// 2. DISPLAY PATIENTS
// ===================================

function createPatientRow(patient) {
    const row = document.createElement("tr");

    [patient.id, patient.name, patient.age, patient.gender, patient.phone]
        .forEach(function (value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

    // Status label
    const statusCell = document.createElement("td");
    const statusLabel = document.createElement("span");
    statusLabel.className = "status " + patient.status.toLowerCase();
    statusLabel.textContent = patient.status;
    statusCell.appendChild(statusLabel);
    row.appendChild(statusCell);

    // Edit and Delete buttons
    const actionsCell = document.createElement("td");
    const actionsContainer = document.createElement("div");
    actionsContainer.className = "patient-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "edit-button";
    editButton.dataset.action = "edit";
    editButton.dataset.id = patient.id;
    editButton.textContent = "Edit";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = patient.id;
    deleteButton.textContent = "Delete";

    actionsContainer.append(editButton, deleteButton);
    actionsCell.appendChild(actionsContainer);
    row.appendChild(actionsCell);

    return row;
}

function updateDashboardStats() {
    statTotalPatients.textContent = patients.length;
    statActivePatients.textContent = countByStatus(patients, "Active");
}

function displayPatients() {
    patientTableBody.innerHTML = "";

    // Filter first, then render only the matching rows
    const visiblePatients = patients.filter(function (patient) {
        return matchesFilters(patient, searchInput.value, statusFilter.value);
    });

    visiblePatients.forEach(function (patient) {
        patientTableBody.appendChild(createPatientRow(patient));
    });

    patientCount.textContent =
        "Showing " + visiblePatients.length + " of " + patients.length + " patient records";

    updateDashboardStats();
}

// ===================================
// 3. FORM HELPERS
// ===================================

function resetForm() {
    patientForm.reset();
    editingPatientId = null;
    patientFormTitle.textContent = "Add New Patient";
    savePatientButton.textContent = "Save Patient";
}

function openForm() {
    patientFormContainer.hidden = false;
    patientFormContainer.scrollIntoView({ behavior: "smooth" });
}

// ===================================
// 4. EDIT AND DELETE PATIENTS
// ===================================

patientTableBody.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const patientID = button.dataset.id;
    const action = button.dataset.action;

    if (action === "edit") {
        const patient = patients.find(function (item) {
            return item.id === patientID;
        });

        if (!patient) return;

        editingPatientId = patientID;

        document.getElementById("new-patient-name").value = patient.name;
        document.getElementById("new-patient-age").value = patient.age;
        document.getElementById("new-patient-gender").value = patient.gender;
        document.getElementById("new-patient-phone").value = patient.phone;
        document.getElementById("new-patient-status").value = patient.status;

        patientFormTitle.textContent = "Edit Patient";
        savePatientButton.textContent = "Save Changes";

        openForm();
    }

    if (action === "delete") {
        const confirmed = confirm("Are you sure you want to delete this patient?");
        if (!confirmed) return;

        patients = patients.filter(function (patient) {
            return patient.id !== patientID;
        });

        savePatients();
        displayPatients();
    }
});

// ===================================
// 5. SEARCH AND FILTER
// ===================================

searchInput.addEventListener("input", displayPatients);
statusFilter.addEventListener("change", displayPatients);

// ===================================
// 6. ADD / EDIT FORM EVENTS
// ===================================

addPatientButton.addEventListener("click", function () {
    resetForm();
    openForm();
});

cancelPatientButton.addEventListener("click", function () {
    resetForm();
    patientFormContainer.hidden = true;
});

patientForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const patientDetails = {
        name: document.getElementById("new-patient-name").value.trim(),
        age: Number(document.getElementById("new-patient-age").value),
        gender: document.getElementById("new-patient-gender").value,
        phone: document.getElementById("new-patient-phone").value.trim(),
        status: document.getElementById("new-patient-status").value
    };

    if (editingPatientId) {
        const patientIndex = patients.findIndex(function (patient) {
            return patient.id === editingPatientId;
        });

        if (patientIndex !== -1) {
            patients[patientIndex] = Object.assign({}, patients[patientIndex], patientDetails);
        }

        alert("Patient updated successfully!");
    } else {
        patients.push(Object.assign({ id: generatePatientID(patients) }, patientDetails));
        alert("Patient added successfully!");
    }

    savePatients();
    resetForm();
    patientFormContainer.hidden = true;

    searchInput.value = "";
    statusFilter.value = "all";

    displayPatients();
});

// ===================================
// 7. INITIALIZE THE DASHBOARD
// ===================================

async function init() {
    try {
        patients = await loadPatients();

        // Save the original records on the first visit
        if (localStorage.getItem(STORAGE_KEY) === null) {
            savePatients();
        }
    } catch (error) {
        console.error(error);
        patientCount.textContent =
            "Could not load patient records. Run the app through a local server (see README).";
        return;
    }

    displayPatients();
}

init();
