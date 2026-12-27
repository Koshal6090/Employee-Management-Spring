
const API_URL = "/api/employees";

const employeeForm = document.getElementById("employeeForm");
const employeeTable = document.getElementById("employeeTable");
const message = document.getElementById("message");

// Escape values before inserting database data into HTML.
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Display a message on the page.
function showMessage(text, isError = false) {
    message.textContent = text;
    message.style.color = isError ? "#dc2626" : "#15803d";
}

// Fetch and display employees.
async function loadEmployees(url = API_URL) {
    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Unable to fetch employees.");
        }

        const employees = await response.json();
        displayEmployees(employees);

    } catch (error) {
        showMessage(error.message, true);
        employeeTable.innerHTML =
            '<tr><td colspan="6">Could not load employees.</td></tr>';
    }
}

// Display employee records in the table.
function displayEmployees(employees) {
    document.getElementById("employeeCount").textContent =
        `${employees.length} employee(s)`;

    if (employees.length === 0) {
        employeeTable.innerHTML =
            '<tr><td colspan="6">No employees found.</td></tr>';
        return;
    }

    employeeTable.innerHTML = employees.map(employee => `
        <tr>
            <td>${escapeHTML(employee.id)}</td>
            <td>${escapeHTML(employee.name)}</td>
            <td>${escapeHTML(employee.email)}</td>
            <td>${escapeHTML(employee.department)}</td>
            <td>₹${Number(employee.salary).toLocaleString("en-IN")}</td>
            <td>
                <button data-action="edit" data-id="${Number(employee.id)}">
                    Edit
                </button>
                <button class="delete-button"
                        data-action="delete"
                        data-id="${Number(employee.id)}">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");
}

// Add or update an employee.
employeeForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const id = document.getElementById("employeeId").value;

    const employee = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        department: document.getElementById("department").value.trim(),
        salary: Number(document.getElementById("salary").value)
    };

    try {
        const response = await fetch(
            id ? `${API_URL}/${id}` : API_URL,
            {
                method: id ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(employee)
            }
        );

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.detail || "Unable to save employee.");
        }

        showMessage(id ? "Employee updated successfully." :
                          "Employee added successfully.");

        resetForm();
        loadEmployees();

    } catch (error) {
        showMessage(error.message, true);
    }
});

// Handle Edit and Delete button clicks.
employeeTable.addEventListener("click", async function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "edit") {
        await editEmployee(id);
    } else if (action === "delete") {
        await deleteEmployee(id);
    }
});

// Get an employee and fill the form for editing.
async function editEmployee(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`);

        if (!response.ok) {
            throw new Error("Employee not found.");
        }

        const employee = await response.json();

        document.getElementById("employeeId").value = employee.id;
        document.getElementById("name").value = employee.name;
        document.getElementById("email").value = employee.email;
        document.getElementById("department").value = employee.department;
        document.getElementById("salary").value = employee.salary;

        document.getElementById("formTitle").textContent = "Edit Employee";
        document.getElementById("submitButton").textContent = "Update Employee";
        document.getElementById("cancelButton").classList.remove("hidden");

        window.scrollTo({ top: 0, behavior: "smooth" });

    } catch (error) {
        showMessage(error.message, true);
    }
}

// Delete an employee.
async function deleteEmployee(id) {
    if (!confirm("Are you sure you want to delete this employee?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Unable to delete employee.");
        }

        showMessage("Employee deleted successfully.");
        loadEmployees();

    } catch (error) {
        showMessage(error.message, true);
    }
}

// Reset the form.
function resetForm() {
    employeeForm.reset();

    document.getElementById("employeeId").value = "";
    document.getElementById("formTitle").textContent = "Add Employee";
    document.getElementById("submitButton").textContent = "Add Employee";
    document.getElementById("cancelButton").classList.add("hidden");
}

document.getElementById("cancelButton").addEventListener("click", resetForm);

// Search employees by name.
document.getElementById("searchButton").addEventListener("click", function() {
    const name = document.getElementById("searchName").value.trim();

    if (!name) {
        showMessage("Enter a name to search.", true);
        return;
    }

    showMessage("");
    loadEmployees(`${API_URL}/search?name=${encodeURIComponent(name)}`);
});

// Filter employees by department.
document.getElementById("departmentButton").addEventListener("click", function() {
    const department = document.getElementById("filterDepartment").value.trim();

    if (!department) {
        showMessage("Enter a department.", true);
        return;
    }

    showMessage("");
    loadEmployees(`${API_URL}/department/${encodeURIComponent(department)}`);
});

// Filter employees by minimum salary.
document.getElementById("salaryButton").addEventListener("click", function() {
    const salary = document.getElementById("minSalary").value;

    if (salary === "" || Number(salary) < 0) {
        showMessage("Enter a valid minimum salary.", true);
        return;
    }

    showMessage("");
    loadEmployees(`${API_URL}/salary?min=${encodeURIComponent(salary)}`);
});

// Show all employees.
document.getElementById("showAllButton").addEventListener("click", function() {
    document.getElementById("searchName").value = "";
    document.getElementById("filterDepartment").value = "";
    document.getElementById("minSalary").value = "";

    showMessage("");
    loadEmployees();
});

// Load employees when the page opens.
loadEmployees();
