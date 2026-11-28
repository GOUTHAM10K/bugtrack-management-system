

const API = "/api/bugs";

const $ = id => document.getElementById(id);

let bugs = [];
let messageTimer;

const modal = $("bugModal");
const form = $("bugForm");

// Common API request function
async function request(url, options = {}) {
    const response = await fetch(url, options);

    if (!response.ok) {
        throw new Error(`Request failed (HTTP ${response.status})`);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

// Display notification
function showMessage(text, error = false) {
    const message = $("message");

    clearTimeout(messageTimer);

    message.textContent = text;
    message.className = error
        ? "error-message"
        : "success-message";

    message.hidden = false;

    messageTimer = setTimeout(() => {
        message.hidden = true;
    }, 5000);
}

// Load all bugs from Spring Boot
async function loadBugs() {
    try {
        bugs = await request(API);

        bugs.sort((a, b) => b.id - a.id);

        renderBugs();
        return true;
    } catch (error) {
        showMessage("Unable to load bugs. Check the server.", true);
        return false;
    }
}

// Load dashboard statistics
async function loadStats() {
    try {
        const stats = await request(`${API}/stats`);

        $("total").textContent = stats.total;
        $("open").textContent = stats.open;
        $("inProgress").textContent = stats.inProgress;
        $("fixed").textContent = stats.fixed;
        $("closed").textContent = stats.closed;
        return true;

    } catch (error) {
        showMessage("Unable to load statistics.", true);
        return false;
    }
}

// Refresh dashboard
async function refreshDashboard() {
    const results = await Promise.all([
        loadBugs(),
        loadStats()
    ]);

    return results.every(Boolean);
}

// Create a table cell safely
function createCell(value) {
    const cell = document.createElement("td");

    cell.textContent = value ?? "—";

    return cell;
}

// Create colored status badges
function createBadge(value) {
    const badge = document.createElement("span");

    badge.className =
        `badge badge-${String(value).toLowerCase()}`;

    badge.textContent =
        String(value).replaceAll("_", " ");

    return badge;
}

// Render and filter bug table
function renderBugs() {

    const keyword = $("search").value.toLowerCase().trim();
    const status = $("statusFilter").value;
    const priority = $("priorityFilter").value;

    const filtered = bugs.filter(bug => {

        const matchesSearch =
            bug.title.toLowerCase().includes(keyword);

        const matchesStatus =
            !status || bug.status === status;

        const matchesPriority =
            !priority || bug.priority === priority;

        return matchesSearch &&
            matchesStatus &&
            matchesPriority;
    });

    const table = $("bugTable");

    table.replaceChildren();

    if (filtered.length === 0) {

        const row = document.createElement("tr");
        const cell = createCell("No bugs found.");

        cell.colSpan = 8;
        cell.className = "empty";

        row.appendChild(cell);
        table.appendChild(row);

    } else {

        filtered.forEach(bug => {

            const row = document.createElement("tr");

            row.appendChild(
                createCell(`BUG-${String(bug.id).padStart(3, "0")}`)
            );

            const issueCell = document.createElement("td");

            const title = document.createElement("div");
            title.className = "issue-title";
            title.textContent = bug.title;

            const description = document.createElement("div");
            description.className = "issue-description";
            description.textContent = bug.description;
            description.title = bug.description;

            issueCell.append(title, description);
            row.appendChild(issueCell);

            row.appendChild(createCell(bug.reportedBy));
            row.appendChild(
                createCell(bug.assignedTo || "Unassigned")
            );

            ["severity", "priority", "status"].forEach(field => {

                const cell = document.createElement("td");

                cell.appendChild(createBadge(bug[field]));
                row.appendChild(cell);

            });

            const actionCell = document.createElement("td");

            const actions = document.createElement("div");
            actions.className = "actions";

            const editButton = document.createElement("button");
            editButton.className = "edit-btn";
            editButton.textContent = "Edit";

            editButton.addEventListener("click", () => {
                editBug(bug.id);
            });

            const deleteButton = document.createElement("button");
            deleteButton.className = "delete-btn";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", () => {
                deleteBug(bug.id);
            });

            actions.append(editButton, deleteButton);
            actionCell.appendChild(actions);
            row.appendChild(actionCell);

            table.appendChild(row);

        });
    }

    $("resultCount").textContent =
        `Showing ${filtered.length} of ${bugs.length} bugs`;
}

// Open report bug form
function openCreateForm() {

    form.reset();

    $("bugId").value = "";
    $("modalTitle").textContent = "Report New Bug";
    $("formError").textContent = "";

    $("status").value = "OPEN";
    $("status").disabled = true;

    modal.showModal();
}

// Open edit bug form
async function editBug(id) {

    try {

        const bug = await request(`${API}/${id}`);

        $("bugId").value = bug.id;
        $("title").value = bug.title;
        $("description").value = bug.description;
        $("reportedBy").value = bug.reportedBy;
        $("assignedTo").value = bug.assignedTo || "";
        $("severity").value = bug.severity;
        $("priority").value = bug.priority;
        $("status").value = bug.status;

        $("status").disabled = false;

        $("modalTitle").textContent = `Edit Bug #${id}`;
        $("formError").textContent = "";

        modal.showModal();

    } catch (error) {
        showMessage("Unable to retrieve bug details.", true);
    }
}

// Create or update bug
form.addEventListener("submit", async event => {

    event.preventDefault();

    const id = $("bugId").value;

    const bug = {
        title: $("title").value.trim(),
        description: $("description").value.trim(),
        reportedBy: $("reportedBy").value.trim(),
        assignedTo: $("assignedTo").value.trim(),
        severity: $("severity").value,
        priority: $("priority").value,
        status: $("status").value
    };

    if (!bug.title || !bug.description || !bug.reportedBy) {
        $("formError").textContent =
            "Please fill in all required fields.";
        return;
    }

    const method = id ? "PUT" : "POST";
    const url = id ? `${API}/${id}` : API;

    $("saveBtn").disabled = true;
    $("formError").textContent = "";

    try {

        await request(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(bug)
        });

        modal.close();

        const refreshed = await refreshDashboard();

        if (refreshed) {
            showMessage(
                id
                    ? "Bug updated successfully!"
                    : "Bug reported successfully!"
            );
        } else {
            showMessage(
                "Bug saved, but dashboard refresh failed.",
                true
            );
        }

    } catch (error) {

        $("formError").textContent =
            "Unable to save bug. " + error.message;

    } finally {
        $("saveBtn").disabled = false;
    }
});

// Delete bug
async function deleteBug(id) {

    const confirmed = confirm(
        `Are you sure you want to delete Bug #${id}?`
    );

    if (!confirmed) return;

    try {

        await request(`${API}/${id}`, {
            method: "DELETE"
        });

        const refreshed = await refreshDashboard();

        if (refreshed) {
            showMessage("Bug deleted successfully!");
        } else {
            showMessage(
                "Bug deleted, but dashboard refresh failed.",
                true
            );
        }

    } catch (error) {
        showMessage("Unable to delete bug.", true);
    }
}

// Event listeners
$("reportBtn").addEventListener("click", openCreateForm);

$("navReport").addEventListener("click", openCreateForm);

$("closeModal").addEventListener("click", () => modal.close());

$("cancelBtn").addEventListener("click", () => modal.close());

$("refreshBtn").addEventListener("click", refreshDashboard);

$("search").addEventListener("input", renderBugs);

$("statusFilter").addEventListener("change", renderBugs);

$("priorityFilter").addEventListener("change", renderBugs);

// Initial dashboard load
refreshDashboard();
