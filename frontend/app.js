const apiBase = ""; // same origin (served by FastAPI)

const elements = {
  form: document.getElementById("user-form"),
  username: document.getElementById("username"),
  first_name: document.getElementById("first_name"),
  last_name: document.getElementById("last_name"),
  email: document.getElementById("email"),
  password: document.getElementById("password"),
  phone_number: document.getElementById("phone_number"),
  submitBtn: document.getElementById("submit-btn"),
  cancelBtn: document.getElementById("cancel-btn"),
  usersList: document.getElementById("users-list"),
  refresh: document.getElementById("refresh"),
  search: document.getElementById("search"),
  formTitle: document.getElementById("form-title"),
};

let editingUsername = null;

async function listUsers() {
  const res = await fetch(`${apiBase}/users/`);
  if (!res.ok) {
    alert("Failed to fetch users");
    return;
  }
  const users = await res.json();
  renderUsers(users);
}

function renderUsers(users) {
  const q = elements.search.value.trim().toLowerCase();
  const filtered = users.filter((u) => u.username.toLowerCase().includes(q));
  elements.usersList.innerHTML = "";
  if (filtered.length === 0) {
    elements.usersList.innerHTML = "<li>No users found</li>";
    return;
  }
  filtered.forEach((u) => {
    const li = document.createElement("li");
    li.className = "user-item";
    li.innerHTML = `
      <div class="user-meta">
        <div><strong>${u.username}</strong></div>
        <div>${u.first_name} ${u.last_name}</div>
        <div>${u.email}</div>
        <div>${u.phone_number || ""}</div>
      </div>
      <div class="user-actions">
        <button data-action="edit" data-username="${u.username}">Edit</button>
        <button data-action="delete" data-username="${
          u.username
        }" class="destructive">Delete</button>
      </div>
    `;
    elements.usersList.appendChild(li);
  });
}

async function getUser(username) {
  const res = await fetch(`${apiBase}/users/${encodeURIComponent(username)}`);
  if (!res.ok) throw new Error("User not found");
  return res.json();
}

async function createUser(payload) {
  const res = await fetch(`${apiBase}/users/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res;
}

async function updateUser(username, payload) {
  const res = await fetch(`${apiBase}/users/${encodeURIComponent(username)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res;
}

async function patchUser(username, payload) {
  const res = await fetch(`${apiBase}/users/${encodeURIComponent(username)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res;
}

async function deleteUser(username) {
  const res = await fetch(`${apiBase}/users/${encodeURIComponent(username)}`, {
    method: "DELETE",
  });
  return res;
}

// handlers
elements.form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    username: elements.username.value.trim(),
    first_name: elements.first_name.value.trim(),
    last_name: elements.last_name.value.trim(),
    email: elements.email.value.trim(),
    password: elements.password.value,
    phone_number: elements.phone_number.value.trim(),
  };

  try {
    let res;
    if (editingUsername) {
      // if username changed, we do a full PUT to the original username
      res = await updateUser(editingUsername, payload);
      if (res.ok) {
        resetForm();
        listUsers();
        alert("User updated");
      } else {
        const err = await res.json().catch(() => ({ detail: "error" }));
        alert("Update failed: " + (err.detail || res.statusText));
      }
    } else {
      res = await createUser(payload);
      if (res.ok) {
        resetForm();
        listUsers();
        alert("User created");
      } else {
        const err = await res.json().catch(() => ({ detail: "error" }));
        alert("Create failed: " + (err.detail || res.statusText));
      }
    }
  } catch (err) {
    alert("Request failed: " + err.message);
  }
});

function resetForm() {
  editingUsername = null;
  elements.formTitle.textContent = "Create user";
  elements.submitBtn.textContent = "Create";
  elements.cancelBtn.classList.add("hidden");
  elements.username.disabled = false;
  elements.form.reset();
}

elements.cancelBtn.addEventListener("click", resetForm);

elements.usersList.addEventListener("click", async (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const action = btn.dataset.action;
  const username = btn.dataset.username;
  if (action === "edit") {
    try {
      const user = await getUser(username);
      editingUsername = username;
      elements.formTitle.textContent = "Edit user: " + username;
      elements.submitBtn.textContent = "Save";
      elements.cancelBtn.classList.remove("hidden");
      elements.username.value = user.username;
      elements.username.disabled = true; // prevent changing primary key here
      elements.first_name.value = user.first_name;
      elements.last_name.value = user.last_name;
      elements.email.value = user.email;
      elements.password.value = user.password;
      elements.phone_number.value = user.phone_number;
    } catch (err) {
      alert("Failed to load user");
    }
  } else if (action === "delete") {
    if (!confirm("Delete " + username + "?")) return;
    const res = await deleteUser(username);
    if (res.ok) {
      alert("Deleted");
      listUsers();
    } else {
      const err = await res.json().catch(() => ({ detail: "error" }));
      alert("Delete failed: " + (err.detail || res.statusText));
    }
  }
});

elements.refresh.addEventListener("click", listUsers);
elements.search.addEventListener("input", listUsers);

// initial load
listUsers();
