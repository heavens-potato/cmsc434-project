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

function showPreferences() {
  const shoppingStyle = document.querySelector('input[name="shopping_style"]:checked').value;
  let diet = document.getElementById("dietary_restictions").value

  if (diet == "None") {
    diet = "no dietary restrictions."
  } else if (diet == "Gluten Free") {
    diet = "a gluten-free diet."
  } else if (diet == "Dairy Free") {
    diet = "a dairy-free diet."
  } else if (diet == "Vegetarian") {
    diet = "a vegetarian diet."
  } else if (diet == "Vegan") {
    diet = "a vegan diet."
  } else if (diet == "Other") {
    diet = "other dietary restrictions."
  }

  document.getElementById("showing_preference_result").textContent = 
  "Your Preferences: " + shoppingStyle + " shopping and " + diet;

}