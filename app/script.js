// Function to make alert disappear when X is clicked

// Select all of the alerts on home (which is whatever has the x icon)
const alerts = document.querySelectorAll('.ti-x');

//iterate over the alerts
alerts.forEach((x) => {
  // Add a tracker for when X is clicked
  x.addEventListener('click', () => {
    // remove the alert box where the X is clicked, use .closest() ere to find the alert element so we don't remove all of the alerts
    x.closest('.home-alert').remove();
  });
});