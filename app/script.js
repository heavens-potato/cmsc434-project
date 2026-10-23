// Function to make alert disappear when X is clicked

// Select all of the alerts on home (which is whatever has the x icon)
const alerts = document.querySelectorAll(".ti-x");

//iterate over the alerts
alerts.forEach((x) => {
  // Add a tracker for when X is clicked
  x.addEventListener("click", () => {
    // remove the alert box where the X is clicked, use .closest() ere to find the alert element so we don't remove all of the alerts
    x.closest(".home-alert").remove();
  });
});

// Dummy grocery list data
const groceryLists = {
  traderJoes: {
    name: "Trader Joe's Run",
    items: [
      { id: 1, name: "Milk", quantity: 1, unit: "gallon", checked: false },
      { id: 2, name: "Eggs", quantity: 12, unit: "count", checked: false },
      { id: 3, name: "Bananas", quantity: 6, unit: "count", checked: false },
      { id: 5, name: "Bread", quantity: 1, unit: "loaf", checked: false },
    ],
  },

  costco: {
    name: "Costco",
    items: [
      { id: 1, name: "Rice", quantity: 5, unit: "lbs", checked: false },
      { id: 2, name: "Chicken", quantity: 4, unit: "lbs", checked: false },
      { id: 3, name: "Eggs", quantity: 24, unit: "count", checked: false },
      { id: 4, name: "Water", quantity: 1, unit: "case", checked: false },
    ],
  },
};

// dummy inventory data
const inventoryLists = {
  fridge: {
    name: "Fridge",
    // For the expirationDate part the data type will be type="date" but it can be stored as a string since date.value is "YYYY-MM-DD"
    items: [
      { id: 1, name: "Ground Beef", quantity: 2, unit: "lbs", expirationDate: "2026-10-28"},
      { id: 2, name: "Eggs", quantity: 16, unit: "count", expirationDate: "2026-11-12"},
      { id: 3, name: "Milk", quantity: 1, unit: "gallon", expirationDate: "2026-10-29"},
    ],
  },

  pantry: {
    name: "Pantry",
    items: [
      { id: 1, name: "Spaghetti", quantity: 5, unit: "lbs", expirationDate: "2027-04-21"},
      { id: 2, name: "Fruit loops", quantity: 1, unit: "box", expirationDate: "2027-09-30"},
      { id: 3, name: "Water", quantity: 1, unit: "case", expirationDate: "2028-10-31"},
    ],
  },
};

// Load saved grocery lists from localStorage
const savedGroceryLists = localStorage.getItem("groceryLists");

if (savedGroceryLists) {
  Object.assign(groceryLists, JSON.parse(savedGroceryLists));
}

// Save grocery lists to localStorage
function saveGroceryLists() {
  localStorage.setItem("groceryLists", JSON.stringify(groceryLists));
}

// Find grocery list on current page
const groceryContainer = document.querySelector(".grocery-list");

// TODO: 
// Add conditional here that renders, updates and stores items in inventoryList as well
// The best way seems to be adding if statements that can determine when we're using groceryList vs inventoryList
// this also future proofs for other features that also use lists (possibly profiles and recipes)
if (groceryContainer) {
  const listId = groceryContainer.dataset.list;
  const groceryList = groceryLists[listId];
  const sortSelect = document.getElementById("grocery-sort-select");
  let currentSort = "default";

  if (groceryList) {
    const addButton = document.getElementById("add-item-button");
    const backButton = document.getElementById("back-button");
    const form = document.getElementById("add-item-form");
    const formTitle = document.getElementById("item-form-title");
    const saveButton = document.getElementById("save-item-button");
    const listHeader = groceryContainer.querySelector(".grocery-list-header");
    const listItems = groceryContainer.querySelector(".grocery-list-items");
    sortSelect.addEventListener("change", () => {
      currentSort = sortSelect.value;
      renderGroceryList();
    });

    // Track which item is being edited (null means adding a new item)
    let editingItem = null;

    // Show the form for adding or editing
    function openItemForm(item = null) {
      editingItem = item;

      if (item) {
        formTitle.textContent = "Edit Grocery Item";
        saveButton.textContent = "Save Changes";

        document.getElementById("item-name").value = item.name;
        document.getElementById("item-quantity").value = item.quantity;
        document.getElementById("item-unit").value = item.unit;
      } else {
        form.reset();
        formTitle.textContent = "Add Grocery Item";
        saveButton.textContent = "Save Item";
      }

      listHeader.hidden = true;
      listItems.hidden = true;
      addButton.hidden = true;
      backButton.hidden = true;
      listHeader.hidden = true;
      sortSelect.parentElement.hidden = true;
      form.hidden = false;
    }

    // Close the form and return to grocery list
    function closeItemForm() {
      form.reset();
      form.hidden = true;
      editingItem = null;

      listHeader.hidden = false;
      sortSelect.parentElement.hidden = false;
      listItems.hidden = false;
      listHeader.hidden = false;
      backButton.hidden = false;
      addButton.hidden = false;
    }

    // Add new item button
    addButton.onclick = () => openItemForm();

    // Cancel button
    document.getElementById("cancel-add-item").onclick = closeItemForm;

    // Save item (add or edit)
    form.onsubmit = (event) => {
      event.preventDefault();

      const name = document.getElementById("item-name").value.trim();
      const quantity = Number(document.getElementById("item-quantity").value);
      const unit = document.getElementById("item-unit").value.trim();

      if (editingItem) {
        // Update existing item
        editingItem.name = name;
        editingItem.quantity = quantity;
        editingItem.unit = unit;
      } else {
        // Add new item
        groceryList.items.push({
          id: Date.now(),
          name: name,
          quantity: quantity,
          unit: unit,
          checked: false,
        });
      }
      saveGroceryLists()
      renderGroceryList();
      closeItemForm();
    };

    // Display grocery items
    function renderGroceryList() {
      listItems.innerHTML = "";
      // Make a copy so sorting doesn't change the original list order
      const sortedItems = [...groceryList.items];

      if (currentSort === "az") {
        sortedItems.sort((a, b) => a.name.localeCompare(b.name));
      } else if (currentSort === "za") {
        sortedItems.sort((a, b) => b.name.localeCompare(a.name));
      } else if (currentSort === "unchecked") {
        sortedItems.sort((a, b) => Number(a.checked) - Number(b.checked));
      }

      sortedItems.forEach((item) => {
        const row = document.createElement("div");
        row.className = "grocery-item yellow-box";

        const name = document.createElement("span");
        name.textContent = item.name;

        const quantity = document.createElement("span");
        quantity.textContent = `${item.quantity} ${item.unit}`;

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = item.checked;

        checkbox.addEventListener("change", () => {
          item.checked = checkbox.checked;
          saveGroceryLists()

          if (currentSort === "unchecked") {
            renderGroceryList();
          }
        });

        // Edit button
        const editButton = document.createElement("button");
        editButton.className = "grocery-edit-button";
        editButton.innerHTML = '<i class="ti ti-pencil"></i>';
        editButton.setAttribute("aria-label", `Edit ${item.name}`);

        editButton.onclick = () => openItemForm(item);

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.className = "grocery-delete-button";
        deleteButton.innerHTML = '<i class="ti ti-trash"></i>';
        deleteButton.setAttribute("aria-label", `Delete ${item.name}`);

        deleteButton.onclick = () => {
          groceryList.items = groceryList.items.filter(
            (groceryItem) => groceryItem.id !== item.id,
          );
          saveGroceryLists()
          renderGroceryList();
        };

        // Container for edit/delete buttons
        const actions = document.createElement("div");
        actions.className = "grocery-item-actions";
        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        row.appendChild(name);
        row.appendChild(quantity);
        row.appendChild(checkbox);
        row.appendChild(actions);

        listItems.appendChild(row);
      });
    }

    // Initial display
    renderGroceryList();
  }
}

// Reset demo data to original values
const resetButton = document.getElementById("reset-demo-button");

if (resetButton) {
  resetButton.addEventListener("click", () => {
    if (confirm("Reset all demo data to its original state?")) {
      localStorage.removeItem("groceryLists");
      location.reload();
    }
  });
}