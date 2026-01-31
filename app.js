// =====================
// "BACKEND" (localStorage)
// =====================
const USERS = [{ username: "admin", password: "1234", role: "admin" },
               { username: "user", password: "1111", role: "user" }];

const POLLS = [{
  id: 1,
  question: "Favorite Programming Language?",
  options: ["JavaScript", "Python", "Java"],
  status: "active"
}];

if (!localStorage.getItem("votes")) {
  localStorage.setItem("votes", JSON.stringify([]));
}

let currentUser = null;
let currentPoll = null;

// =====================
// AUTH
// =====================
function login() {
  const u = username.value;
  const p = password.value;

  const user = USERS.find(x => x.username === u && x.password === p);
  if (!user) {
    loginError.textContent = "Invalid credentials";
    return;
  }

  currentUser = user;
  loginPage.classList.add("hidden");
  pollListPage.classList.remove("hidden");
  loadPolls();

  if (user.role === "admin") {
    adminPage.classList.remove("hidden");
    renderAdmin();
  }
}

function logout() {
  location.reload();
}

// =====================
// POLLS
// =====================
function loadPolls() {
  pollList.innerHTML = "";
  POLLS.filter(p => p.status === "active").forEach(p => {
    const li = document.createElement("li");
    li.textContent = p.question;
    li.onclick = () => viewPoll(p);
    pollList.appendChild(li);
  });
}

function viewPoll(poll) {
  currentPoll = poll;
  pollListPage.classList.add("hidden");
  pollViewPage.classList.remove("hidden");

  pollQuestion.textContent = poll.question;
  pollOptions.innerHTML = "";

  poll.options.forEach(opt => {
    const btn = document.createElement("button");
    btn.textContent = opt;
    btn.onclick = () => vote(opt);
    pollOptions.appendChild(btn);
  });
}

function goBack() {
  pollViewPage.classList.add("hidden");
  pollListPage.classList.remove("hidden");
}

// =====================
// VOTING
// =====================
function vote(option) {
  const votes = JSON.parse(localStorage.getItem("votes"));

  const already = votes.find(v =>
    v.user === currentUser.username &&
    v.pollId === currentPoll.id &&
    v.status === "active"
  );

  if (already) {
    voteMsg.textContent = "❌ You already voted";
    voteMsg.className = "error";
    return;
  }

  votes.push({
    user: currentUser.username,
    pollId: currentPoll.id,
    option,
    time: new Date().toLocaleString(),
    status: "active"
  });

  localStorage.setItem("votes", JSON.stringify(votes));
  voteMsg.textContent = "✅ Vote submitted!";
  voteMsg.className = "success";

  renderAdmin();
}

// =====================
// ADMIN PANEL
// =====================
function renderAdmin() {
  const votes = JSON.parse(localStorage.getItem("votes"));
  adminTable.innerHTML = "";

  votes.forEach(v => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${v.user}</td>
      <td>${v.option}</td>
      <td>${v.time}</td>
      <td>${v.status}</td>
      <td>${v.status === "active"
        ? `<button onclick="releaseVote('${v.user}','${v.time}')">Release</button>`
        : "-"}</td>
    `;
    adminTable.appendChild(tr);
  });
}

function releaseVote(user, time) {
  const votes = JSON.parse(localStorage.getItem("votes"));
  const v = votes.find(x => x.user === user && x.time === time);
  if (v) v.status = "released";
  localStorage.setItem("votes", JSON.stringify(votes));
  renderAdmin();
}
