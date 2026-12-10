# CareFlow – Patient Management Dashboard

CareFlow is a front-end healthcare management dashboard designed to demonstrate patient record management and basic administrative workflows.

The project was built as a practical web development project using HTML, CSS and JavaScript.

**Live Demo:** https://careflow-patient-management.netlify.app/

## Features

### Patient Management
- Add new patient records.
- Edit existing patient information.
- Delete patient records with confirmation.
- Generate patient IDs automatically.
- Display patient information in a structured table.

### Search and Filtering
- Search patient records.
- Filter patients by status.
- Combine search and status filtering.

### Dashboard
- Display total patient records.
- Display active patient counts.
- Present patient information in an administrative dashboard.

### Data Handling
- Load initial demonstration records from a JSON file.
- Save changes using browser localStorage.
- Retain demonstration records after refreshing the browser.

## Technologies Used

- HTML5
- CSS3
- JavaScript (ES6+)
- JSON
- Browser localStorage
- Git and GitHub

## Project Structure

```text
careflow-patient-management/
│
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── patientUtils.js
│   └── script.js
├── data/
│   └── patients.json
└── README.md
```

## Getting Started

1. Clone or download this repository.
2. Open the project folder in Visual Studio Code.
3. Install the Live Server extension if you do not already have it.
4. Open `index.html` using Live Server.
5. Explore the patient dashboard and its demonstration features.

A local development server is recommended because the application loads its initial patient data from a JSON file.

## Demonstration Data and Privacy

CareFlow uses fictional demonstration patient records.

Patient data is stored in the browser's localStorage for demonstration purposes. This project does not currently provide a secure backend database, production authentication or healthcare data protection infrastructure.

**Do not enter real patient information. This project is not intended for production healthcare use.**

## Current Limitations and Future Improvements

Potential future improvements include:

- Backend development and database integration.
- Secure authentication and role-based access control.
- More complete appointment management.
- Automated testing.
- Improved form validation and error handling.

## Author

Violet Wambui

Information Technology Student | Aspiring Web Developer

Portfolio: https://portfolio-violet.netlify.app/

GitHub: https://github.com/VioletWambui
