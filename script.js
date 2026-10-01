function showTab(id) {
  document.querySelectorAll("section").forEach((tab) => {
    tab.classList.remove("active");
  });

  document.getElementById(id).classList.add("active");
}

showTab("text");

function profileNotification() {
  document.getElementById("profile_pop_up").showModal()
}

function closePopUp() {
  document.getElementById("profile_pop_up").close()

}