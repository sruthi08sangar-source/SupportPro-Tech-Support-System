
// SupportPro - Main JavaScript

// Save and load demo data
function loadData(key, defaultData) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : defaultData;
    } catch {
        return defaultData;
    }
}

function saveData() {
    localStorage.setItem("supportTickets", JSON.stringify(tickets));
    localStorage.setItem("supportCustomers", JSON.stringify(customers));
    localStorage.setItem("supportAgents", JSON.stringify(agents));
    localStorage.setItem("supportFeedback", JSON.stringify(feedbacks));
}

// Default data
let tickets = loadData("supportTickets", [
    { id: 101, name: "Arun", issue: "Login Problem", priority: "High", status: "Open" },
    { id: 102, name: "Priya", issue: "Internet Issue", priority: "Medium", status: "Pending" },
    { id: 103, name: "Ravi", issue: "Software Error", priority: "Low", status: "Resolved" }
]);

let customers = loadData("supportCustomers", [
    { id: 1, name: "Arun", email: "arun@gmail.com" },
    { id: 2, name: "Priya", email: "priya@gmail.com" },
    { id: 3, name: "Ravi", email: "ravi@gmail.com" }
]);

let agents = loadData("supportAgents", [
    { id: "AG01", name: "John", department: "Technical Support", status: "Available" },
    { id: "AG02", name: "David", department: "Customer Service", status: "Busy" },
    { id: "AG03", name: "Meena", department: "Software Support", status: "Available" }
]);

let feedbacks = loadData("supportFeedback", []);

let nextTicketId = Math.max(103, ...tickets.map(t => Number(t.id) || 0)) + 1;
let nextCustomerId = Math.max(3, ...customers.map(c => Number(c.id) || 0)) + 1;
let nextAgentId = agents.length + 1;

// Navigation
function showPage(pageName, button) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.querySelectorAll(".sidebar button").forEach(btn => {
        btn.classList.remove("active");
    });

    document.getElementById(pageName).classList.add("active");

    if (button) {
        button.classList.add("active");
    }
}

// Activity
function addActivity(message) {
    const list = document.getElementById("activityList");
    const item = document.createElement("li");
    item.textContent = message;
    list.prepend(item);
}

// Dashboard and analytics
function updateDashboard() {
    const total = tickets.length;
    const open = tickets.filter(t => t.status === "Open").length;
    const pending = tickets.filter(t => t.status === "Pending").length;
    const resolved = tickets.filter(t => t.status === "Resolved").length;

    document.getElementById("totalTickets").textContent = total;
    document.getElementById("openTickets").textContent = open;
    document.getElementById("pendingTickets").textContent = pending;
    document.getElementById("resolvedTickets").textContent = resolved;

    document.getElementById("reportTotal").textContent = total;
    document.getElementById("reportOpen").textContent = open;
    document.getElementById("reportPending").textContent = pending;
    document.getElementById("reportResolved").textContent = resolved;

    document.getElementById("weeklyTickets").textContent = total;
    document.getElementById("customerCount").textContent = customers.length;
    document.getElementById("agentCount").textContent = agents.length;

    const rate = total === 0 ? 0 : Math.round(resolved / total * 100);
    document.getElementById("resolutionRate").textContent = rate + "%";

    document.getElementById("analyticsOpen").textContent = "Open: " + open;
    document.getElementById("analyticsPending").textContent = "Pending: " + pending;
    document.getElementById("analyticsResolved").textContent = "Resolved: " + resolved;
}

// Ticket Management
function renderTickets() {
    const list = document.getElementById("ticketList");
    const search = document.getElementById("ticketSearch").value.toLowerCase();

    list.innerHTML = "";

    tickets.filter(ticket =>
        ticket.name.toLowerCase().includes(search) ||
        ticket.issue.toLowerCase().includes(search) ||
        String(ticket.id).includes(search)
    ).forEach(ticket => {
        const row = document.createElement("tr");

        const values = [
            "#" + ticket.id,
            ticket.name,
            ticket.issue,
            ticket.priority
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const statusCell = document.createElement("td");
        const statusSelect = document.createElement("select");

        ["Open", "Pending", "Resolved"].forEach(status => {
            const option = document.createElement("option");
            option.value = status;
            option.textContent = status;
            statusSelect.appendChild(option);
        });

        statusSelect.value = ticket.status;
        statusSelect.addEventListener("change", function() {
            ticket.status = this.value;
            saveData();
            updateDashboard();
            addActivity("Ticket #" + ticket.id + " status updated.");
        });

        statusCell.appendChild(statusSelect);
        row.appendChild(statusCell);

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.onclick = () => editTicket(ticket.id);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.onclick = () => deleteTicket(ticket.id);

        actionCell.append(editButton, deleteButton);
        row.appendChild(actionCell);

        list.appendChild(row);
    });
}

document.getElementById("ticketForm").addEventListener("submit", function(e) {
    e.preventDefault();

    tickets.push({
        id: nextTicketId++,
        name: document.getElementById("customerName").value.trim(),
        issue: document.getElementById("issue").value.trim(),
        priority: document.getElementById("priority").value,
        status: "Open"
    });

    saveData();
    renderTickets();
    updateDashboard();
    addActivity("A new support ticket was created.");

    this.reset();
});

function editTicket(id) {
    const ticket = tickets.find(t => t.id === id);
    if (!ticket) return;

    const issue = prompt("Enter new issue:", ticket.issue);
    if (issue === null || !issue.trim()) return;

    const name = prompt("Enter customer name:", ticket.name);
    if (name === null || !name.trim()) return;

    ticket.issue = issue.trim();
    ticket.name = name.trim();

    saveData();
    renderTickets();
    addActivity("Ticket #" + id + " was edited.");
}

function deleteTicket(id) {
    if (!confirm("Delete this ticket?")) return;

    tickets = tickets.filter(t => t.id !== id);

    saveData();
    renderTickets();
    updateDashboard();
    addActivity("Ticket #" + id + " was deleted.");
}

document.getElementById("ticketSearch").addEventListener("input", renderTickets);

// Customer Management
function renderCustomers() {
    const list = document.getElementById("customerList");
    const search = document.getElementById("customerSearch").value.toLowerCase();

    list.innerHTML = "";

    customers.filter(customer =>
        customer.name.toLowerCase().includes(search) ||
        customer.email.toLowerCase().includes(search)
    ).forEach(customer => {
        const row = document.createElement("tr");

        [customer.id, customer.name, customer.email].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actions = document.createElement("td");

        const edit = document.createElement("button");
        edit.textContent = "Edit";
        edit.onclick = () => editCustomer(customer.id);

        const remove = document.createElement("button");
        remove.textContent = "Delete";
        remove.onclick = () => deleteCustomer(customer.id);

        actions.append(edit, remove);
        row.appendChild(actions);
        list.appendChild(row);
    });
}

document.getElementById("customerForm").addEventListener("submit", function(e) {
    e.preventDefault();

    customers.push({
        id: nextCustomerId++,
        name: document.getElementById("newCustomerName").value.trim(),
        email: document.getElementById("newCustomerEmail").value.trim()
    });

    saveData();
    renderCustomers();
    updateDashboard();
    addActivity("A new customer was added.");

    this.reset();
});

function editCustomer(id) {
    const customer = customers.find(c => c.id === id);
    if (!customer) return;

    const name = prompt("Enter customer name:", customer.name);
    if (name === null || !name.trim()) return;

    const email = prompt("Enter customer email:", customer.email);
    if (email === null || !email.trim()) return;

    customer.name = name.trim();
    customer.email = email.trim();

    saveData();
    renderCustomers();
    addActivity("Customer details were updated.");
}

function deleteCustomer(id) {
    if (!confirm("Delete this customer?")) return;

    customers = customers.filter(c => c.id !== id);

    saveData();
    renderCustomers();
    updateDashboard();
    addActivity("A customer was deleted.");
}

document.getElementById("customerSearch").addEventListener("input", renderCustomers);

// Agent Management
function renderAgents() {
    const list = document.getElementById("agentList");
    list.innerHTML = "";

    agents.forEach(agent => {
        const row = document.createElement("tr");

        [agent.id, agent.name, agent.department, agent.status].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actions = document.createElement("td");

        const edit = document.createElement("button");
        edit.textContent = "Edit";
        edit.onclick = () => editAgent(agent.id);

        const remove = document.createElement("button");
        remove.textContent = "Delete";
        remove.onclick = () => deleteAgent(agent.id);

        actions.append(edit, remove);
        row.appendChild(actions);
        list.appendChild(row);
    });
}

document.getElementById("agentForm").addEventListener("submit", function(e) {
    e.preventDefault();

    agents.push({
        id: "AG" + String(nextAgentId++).padStart(2, "0"),
        name: document.getElementById("agentName").value.trim(),
        department: document.getElementById("agentDepartment").value.trim(),
        status: document.getElementById("agentStatus").value
    });

    saveData();
    renderAgents();
    updateDashboard();
    addActivity("A new support agent was added.");

    this.reset();
});

function editAgent(id) {
    const agent = agents.find(a => a.id === id);
    if (!agent) return;

    const name = prompt("Enter agent name:", agent.name);
    if (name === null || !name.trim()) return;

    const department = prompt("Enter department:", agent.department);
    if (department === null || !department.trim()) return;

    agent.name = name.trim();
    agent.department = department.trim();

    saveData();
    renderAgents();
    addActivity("Agent details were updated.");
}

function deleteAgent(id) {
    if (!confirm("Delete this agent?")) return;

    agents = agents.filter(a => a.id !== id);

    saveData();
    renderAgents();
    updateDashboard();
    addActivity("An agent was deleted.");
}

// Live Chat demo
document.getElementById("chatForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const input = document.getElementById("chatInput");
    const message = input.value.trim();

    if (!message) return;

    const box = document.getElementById("chatBox");
    const newMessage = document.createElement("div");

    newMessage.className = "chat-message";
    newMessage.textContent = "You: " + message;

    box.appendChild(newMessage);
    box.scrollTop = box.scrollHeight;

    input.value = "";
});

// Knowledge Base search
document.getElementById("knowledgeSearch").addEventListener("input", function() {
    const search = this.value.toLowerCase();

    document.querySelectorAll("#knowledgeList .item").forEach(item => {
        item.style.display = item.textContent.toLowerCase().includes(search)
            ? "block" : "none";
    });
});

// Feedback
function renderFeedback() {
    const list = document.getElementById("feedbackList");
    list.innerHTML = "";

    feedbacks.forEach(feedback => {
        const item = document.createElement("li");
        item.textContent = feedback.name + " - " +
            feedback.rating + ": " + feedback.comments;
        list.appendChild(item);
    });
}

document.getElementById("feedbackForm").addEventListener("submit", function(e) {
    e.preventDefault();

    feedbacks.push({
        name: document.getElementById("feedbackName").value.trim(),
        rating: document.getElementById("rating").value,
        comments: document.getElementById("comments").value.trim()
    });

    saveData();
    renderFeedback();

    document.getElementById("feedbackResult").textContent =
        "Thank you! Your feedback has been submitted.";

    this.reset();
});

// Demo Login
document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault();

    document.getElementById("loginResult").textContent =
        "Demo login successful! Real authentication is not connected.";

    this.reset();
});

// Demo Registration
document.getElementById("registerForm").addEventListener("submit", function(e) {
    e.preventDefault();

    document.getElementById("registerResult").textContent =
        "Registration demo completed successfully!";

    this.reset();
});

// Load all data when website opens
renderTickets();
renderCustomers();
renderAgents();
renderFeedback();
updateDashboard();
