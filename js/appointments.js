
"use strict";

// ===================================
// CAREFLOW - APPOINTMENT MANAGEMENT
// Demo data only. Not for real patient records.
// ===================================

const APPOINTMENT_STORAGE_KEY = "careflowAppointments";
const PATIENT_STORAGE_KEY = "careflowPatients";

const appointmentForm = document.getElementById("appointment-form");
const appointmentFormContainer = document.getElementById("appointment-form-container");
const appointmentFormTitle = document.getElementById("appointment-form-title");
const appointmentPatient = document.getElementById("appointment-patient");
const appointmentDoctor = document.getElementById("appointment-doctor");
const appointmentDate = document.getElementById("appointment-date");
const appointmentTime = document.getElementById("appointment-time");
const appointmentStatus = document.getElementById("appointment-status");
const appointmentMessage = document.getElementById("appointment-form-message");
const appointmentTableBody = document.getElementById("appointment-table-body");
const appointmentCount = document.getElementById("appointment-count");

const addAppointmentButton = document.getElementById("add-appointment-button");
const cancelAppointmentButton = document.getElementById("cancel-appointment");
const saveAppointmentButton = document.getElementById("save-appointment-button");

const totalAppointmentsStat = document.getElementById("stat-total-appointments");
const confirmedAppointmentsStat = document.getElementById("stat-confirmed-appointments");
const pendingAppointmentsStat = document.getElementById("stat-pending-appointments");

let appointments = [];
let availablePatients = [];
let editingAppointmentId = null;

// ===================================
// 1. LOAD AND SAVE DATA
// ===================================

function loadAppointments() {
    try {
        const saved = localStorage.getItem(APPOINTMENT_STORAGE_KEY);

        if (saved === null) return [];

        const parsed = JSON.parse(saved);

        if (!Array.isArray(parsed)) {
            throw new Error("Invalid appointment data.");
        }

        return parsed;
    } catch (error) {
        console.error("Could not load appointments:", error);
        return [];
    }
}

function saveAppointments() {
    try {
        localStorage.setItem(
            APPOINTMENT_STORAGE_KEY,
            JSON.stringify(appointments)
        );
        return true;
    } catch (error) {
        console.error("Could not save appointments:", error);
        alert("Could not save appointments. Check browser storage.");
        return false;
    }
}

async function loadAvailablePatients() {
    try {
        const saved = localStorage.getItem(PATIENT_STORAGE_KEY);

        if (saved !== null) {
            const parsed = JSON.parse(saved);

            if (Array.isArray(parsed)) {
                return parsed;
            }
        }
    } catch (error) {
        console.error("Could not read saved patients:", error);
    }

    try {
        const response = await fetch("data/patients.json");

        if (!response.ok) {
            throw new Error("Could not load patient records.");
        }

        const parsed = await response.json();

        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.error(error);
        return [];
    }
}

// ===================================
// 2. PATIENT OPTIONS
// ===================================

function populatePatientOptions(selectedId = "") {
    appointmentPatient.innerHTML = "";

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Select a patient";
    appointmentPatient.appendChild(placeholder);

    availablePatients.forEach(patient => {
        const option = document.createElement("option");
        option.value = patient.id;
        option.textContent = `${patient.name} (${patient.id})`;
        appointmentPatient.appendChild(option);
    });

    appointmentPatient.value = selectedId;
}

// ===================================
// 3. APPOINTMENT STATISTICS
// ===================================

function updateAppointmentStats() {
    totalAppointmentsStat.textContent = appointments.length;

    confirmedAppointmentsStat.textContent =
        appointments.filter(item => item.status === "Confirmed").length;

    pendingAppointmentsStat.textContent =
        appointments.filter(item => item.status === "Pending").length;
}

// ===================================
// 4. DISPLAY APPOINTMENTS
// ===================================

function createAppointmentRow(appointment) {
    const row = document.createElement("tr");

    const patient = availablePatients.find(
        item => item.id === appointment.patientId
    );

    const values = [
        patient ? patient.name : "Unknown patient",
        appointment.date,
        appointment.time,
        appointment.doctor
    ];

    values.forEach(value => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
    });

    const statusCell = document.createElement("td");
    const statusLabel = document.createElement("span");

    statusLabel.className =
        "status " + appointment.status.toLowerCase();

    statusLabel.textContent = appointment.status;
    statusCell.appendChild(statusLabel);
    row.appendChild(statusCell);

    const actionsCell = document.createElement("td");
    const actions = document.createElement("div");
    actions.className = "patient-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "edit-button";
    editButton.dataset.action = "edit";
    editButton.dataset.id = appointment.id;
    editButton.textContent = "Edit";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = appointment.id;
    deleteButton.textContent = "Delete";

    actions.append(editButton, deleteButton);

    if (appointment.status === "Pending") {
        const confirmButton = document.createElement("button");
        confirmButton.type = "button";
        confirmButton.className = "confirm-button";
        confirmButton.dataset.action = "confirm";
        confirmButton.dataset.id = appointment.id;
        confirmButton.textContent = "Confirm";
        actions.appendChild(confirmButton);
    }

    if (appointment.status === "Confirmed") {
        const completeButton = document.createElement("button");
        completeButton.type = "button";
        completeButton.className = "complete-button";
        completeButton.dataset.action = "complete";
        completeButton.dataset.id = appointment.id;
        completeButton.textContent = "Complete";
        actions.appendChild(completeButton);
    }

    actionsCell.appendChild(actions);
    row.appendChild(actionsCell);

    return row;
}

function displayAppointments() {
    appointmentTableBody.innerHTML = "";

    const sortedAppointments = [...appointments].sort((a, b) => {
        const first = `${a.date}T${a.time}`;
        const second = `${b.date}T${b.time}`;

        return first.localeCompare(second);
    });

    if (sortedAppointments.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.textContent = "No appointments yet. Add your first appointment.";

        row.appendChild(cell);
        appointmentTableBody.appendChild(row);
    } else {
        sortedAppointments.forEach(appointment => {
            appointmentTableBody.appendChild(
                createAppointmentRow(appointment)
            );
        });
    }

    appointmentCount.textContent =
        `${appointments.length} appointment record(s)`;

    updateAppointmentStats();
}

// ===================================
// 5. FORM HELPERS
// ===================================

function resetAppointmentForm() {
    appointmentForm.reset();
    editingAppointmentId = null;

    appointmentFormTitle.textContent = "Schedule Appointment";
    saveAppointmentButton.textContent = "Save Appointment";
    appointmentMessage.textContent = "";

    appointmentDate.min = getToday();
    appointmentStatus.value = "Pending";
    populatePatientOptions();
}

function getToday() {
    const now = new Date();
    const offset = now.getTimezoneOffset();

    return new Date(now.getTime() - offset * 60000)
        .toISOString()
        .split("T")[0];
}

function openAppointmentForm() {
    appointmentFormContainer.hidden = false;
    appointmentFormContainer.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    appointmentPatient.focus();
}

function closeAppointmentForm() {
    resetAppointmentForm();
    appointmentFormContainer.hidden = true;
}

// ===================================
// 6. ADD AND EDIT APPOINTMENTS
// ===================================

// addAppointmentButton.addEventListener("click", () => {
//     resetAppointmentForm();
//     openAppointmentForm();
// });
addAppointmentButton.addEventListener("click", async () => {
    availablePatients = await loadAvailablePatients();
    resetAppointmentForm();
    openAppointmentForm();
});

cancelAppointmentButton.addEventListener("click", closeAppointmentForm);

appointmentForm.addEventListener("submit", event => {
    event.preventDefault();

    const patientId = appointmentPatient.value;
    const doctor = appointmentDoctor.value.trim();
    const date = appointmentDate.value;
    const time = appointmentTime.value;
    const status = appointmentStatus.value;

    if (!availablePatients.some(patient => patient.id === patientId)) {
        appointmentMessage.textContent = "Please select a valid patient.";
        return;
    }

    if (doctor.length < 2) {
        appointmentMessage.textContent = "Please enter a valid doctor's name.";
        return;
    }

    if (!date || date < getToday()) {
        appointmentMessage.textContent = "Choose today or a future date.";
        return;
    }

    if (!time) {
        appointmentMessage.textContent = "Please select an appointment time.";
        return;
    }

    const validStatuses = ["Pending", "Confirmed", "Completed"];

    if (!validStatuses.includes(status)) {
        appointmentMessage.textContent = "Please select a valid status.";
        return;
    }

    const appointmentDetails = {
        patientId,
        doctor,
        date,
        time,
        status
    };

    if (editingAppointmentId) {
        const index = appointments.findIndex(
            item => item.id === editingAppointmentId
        );

        if (index === -1) {
            appointmentMessage.textContent = "Appointment could not be found.";
            return;
        }

        appointments[index] = {
            ...appointments[index],
            ...appointmentDetails
        };
    } else {
        appointments.push({
            id: `AP-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            ...appointmentDetails
        });
    }

    if (!saveAppointments()) return;

    closeAppointmentForm();
    displayAppointments();
});

// ===================================
// 7. EDIT, CONFIRM, COMPLETE, DELETE
// ===================================

appointmentTableBody.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const appointment = appointments.find(
        item => item.id === button.dataset.id
    );

    if (!appointment) return;

    const action = button.dataset.action;

    if (action === "edit") {
        editingAppointmentId = appointment.id;

        populatePatientOptions(appointment.patientId);

        appointmentDoctor.value = appointment.doctor;
        appointmentDate.value = appointment.date;
        appointmentTime.value = appointment.time;
        appointmentStatus.value = appointment.status;

        appointmentDate.min = getToday();
        appointmentFormTitle.textContent = "Edit Appointment";
        saveAppointmentButton.textContent = "Save Changes";
        appointmentMessage.textContent = "";

        openAppointmentForm();
    }

    if (action === "confirm") {
        appointment.status = "Confirmed";

        if (saveAppointments()) displayAppointments();
    }

    if (action === "complete") {
        appointment.status = "Completed";

        if (saveAppointments()) displayAppointments();
    }

    if (action === "delete") {
        const confirmed = window.confirm(
            "Are you sure you want to delete this appointment?"
        );

        if (!confirmed) return;

        appointments = appointments.filter(
            item => item.id !== appointment.id
        );

        if (saveAppointments()) displayAppointments();
    }
});

// ===================================
// 8. INITIALIZE
// ===================================

async function initAppointments() {
    appointments = loadAppointments();
    availablePatients = await loadAvailablePatients();

    populatePatientOptions();
    appointmentDate.min = getToday();

    displayAppointments();

    if (availablePatients.length === 0) {
        appointmentCount.textContent =
            "No patients available. Add a patient before scheduling.";
    }
}

initAppointments();

