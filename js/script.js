
// ===================================
// CAREFLOW - PATIENT MANAGEMENT
// ===================================

// Get HTML elements
const searchInput = document.getElementById("patient-search");
const statusFilter = document.getElementById("patient-status");
const patientCount = document.querySelector(".patient-count");

const addPatientButton = document.querySelector(
    "#patients > .section-header .primary-button"
);

const patientFormContainer = document.getElementById(
    "patient-form-container"
);

const patientForm = document.getElementById("patient-form");
const cancelPatientButton = document.getElementById("cancel-patient");
const patientTableBody = document.querySelector(".patient-table tbody");

const STORAGE_KEY = "careflowPatients";

// ===================================
// 1. LOAD AND SAVE PATIENT RECORDS
// ===================================

// Read the original five patients from the HTML
function getInitialPatients() {
    const rows = patientTableBody.querySelectorAll("tr");

    return Array.from(rows).map(function(row) {
        return {
            id: row.cells[0].textContent.trim(),
            name: row.cells[1].textContent.trim(),
            age: row.cells[2].textContent.trim(),
            gender: row.cells[3].textContent.trim(),
            phone: row.cells[4].textContent.trim(),
            status: row.querySelector(".status").textContent.trim()
        };
    });
}

// Load saved records, or use the original HTML records
function loadPatients() {
    try {
        const savedPatients = localStorage.getItem(STORAGE_KEY);

        if (savedPatients !== null) {
            const patients = JSON.parse(savedPatients);

            if (Array.isArray(patients)) {
                return patients;
            }
        }
    } catch (error) {
        console.error("Could not load patient records:", error);
    }

    return getInitialPatients();
}

let patients = loadPatients();
let editingPatientId = null;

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


function displayPatients() {
    patientTableBody.innerHTML = "";

    patients.forEach(function(patient) {
        const row = document.createElement("tr");

        const values = [
            patient.id,
            patient.name,
            patient.age,
            patient.gender,
            patient.phone
        ];

        values.forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // Patient status
        const statusCell = document.createElement("td");
        const statusLabel = document.createElement("span");

        statusLabel.className =
            "status " + patient.status.toLowerCase();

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

        patientTableBody.appendChild(row);
    });

    filterPatients();
}

// ===================================
// EDIT AND DELETE PATIENTS
// ===================================

const patientFormTitle = document.getElementById("patient-form-title");
const savePatientButton = document.getElementById("save-patient-button");

// Listen for clicks on patient action buttons
patientTableBody.addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const patientID = button.dataset.id;
    const action = button.dataset.action;

    // EDIT PATIENT
    if (action === "edit") {
        const patient = patients.find(function(item) {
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

        patientFormContainer.hidden = false;

        patientFormContainer.scrollIntoView({
            behavior: "smooth"
        });
    }

    // DELETE PATIENT
    if (action === "delete") {
        const confirmed = confirm(
            "Are you sure you want to delete this patient?"
        );

        if (!confirmed) return;

        patients = patients.filter(function(patient) {
            return patient.id !== patientID;
        });

        savePatients();
        displayPatients();
    }
});


// ===================================
// 3. SEARCH AND FILTER PATIENTS
// ===================================

function filterPatients() {
    const searchValue = searchInput.value.toLowerCase().trim();
    const selectedStatus = statusFilter.value;

    let visiblePatients = 0;

    const rows = patientTableBody.querySelectorAll("tr");

    rows.forEach(function(row) {
        const patientID = row.cells[0].textContent.toLowerCase();
        const patientName = row.cells[1].textContent.toLowerCase();
        const patientStatus =
            row.querySelector(".status").textContent.trim();

        const matchesSearch =
            patientID.includes(searchValue) ||
            patientName.includes(searchValue);

        const matchesStatus =
            selectedStatus === "all" ||
            patientStatus === selectedStatus;

        if (matchesSearch && matchesStatus) {
            row.style.display = "";
            visiblePatients++;
        } else {
            row.style.display = "none";
        }
    });

    patientCount.textContent =
        `Showing ${visiblePatients} of ${patients.length} patient records`;
}

searchInput.addEventListener("input", filterPatients);
statusFilter.addEventListener("change", filterPatients);


// Open the form for a new patient
addPatientButton.addEventListener("click", function() {
    editingPatientId = null;

    patientForm.reset();

    patientFormTitle.textContent = "Add New Patient";
    savePatientButton.textContent = "Save Patient";

    patientFormContainer.hidden = false;

    patientFormContainer.scrollIntoView({
        behavior: "smooth"
    });
});

// Close the form
cancelPatientButton.addEventListener("click", function() {
    patientForm.reset();

    editingPatientId = null;

    patientFormTitle.textContent = "Add New Patient";
    savePatientButton.textContent = "Save Patient";

    patientFormContainer.hidden = true;
});


// Generate a unique patient ID
function generatePatientID() {
    let highestNumber = 0;

    patients.forEach(function(patient) {
        const number = Number(patient.id.replace("PT-", ""));

        if (Number.isFinite(number)) {
            highestNumber = Math.max(highestNumber, number);
        }
    });

    return "PT-" + String(highestNumber + 1).padStart(3, "0");
}

patientForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const patientDetails = {
        name: document.getElementById("new-patient-name").value.trim(),
        age: document.getElementById("new-patient-age").value,
        gender: document.getElementById("new-patient-gender").value,
        phone: document.getElementById("new-patient-phone").value.trim(),
        status: document.getElementById("new-patient-status").value
    };

    if (editingPatientId) {
        // Update an existing patient
        const patientIndex = patients.findIndex(function(patient) {
            return patient.id === editingPatientId;
        });

        if (patientIndex !== -1) {
            patients[patientIndex] = {
                ...patients[patientIndex],
                ...patientDetails
            };
        }

        alert("Patient updated successfully!");

    } else {
        // Add a new patient
        const newPatient = {
            id: generatePatientID(),
            ...patientDetails
        };

        patients.push(newPatient);

        alert("Patient added successfully!");
    }

    savePatients();

    editingPatientId = null;
    patientForm.reset();

    patientFormTitle.textContent = "Add New Patient";
    savePatientButton.textContent = "Save Patient";

    patientFormContainer.hidden = true;

    searchInput.value = "";
    statusFilter.value = "all";

    displayPatients();
});


// ===================================
// 6. INITIALIZE THE DASHBOARD
// ===================================

// Save the original records on the first visit
if (localStorage.getItem(STORAGE_KEY) === null) {
    savePatients();
}

displayPatients();
