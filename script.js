
// number for each medicine (the sample is number 1)
var medicineNumber = 1;

// how many days each medicine course lasts
var courseDays = {};

// months for dates and completed medicines
var monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
var takenDoses = [];

// doses we already reminded about today
var notified = {};

// show the login form
function openLoginForm() {
    document.getElementById("login-form").style.display = "block";
}

// hide the login form
function closeLoginForm() {
    document.getElementById("login-form").style.display = "none";
}

// save the patient's name and close the login form
function saveLogin(event) {
    event.preventDefault();

    var name = document.getElementById("login-name").value;
    localStorage.setItem("patientName", name);
    document.querySelector(".greeting h2").innerHTML = "Good evening! " + name + " 👋";
    closeLoginForm();
}

// show the form
function openAddMedicineForm() {
    document.getElementById("add-medicine-form").style.display = "block";
}

// hide the form
function closeAddMedicineForm() {
    document.getElementById("add-medicine-form").style.display = "none";
}

// save the medicine to the page
function saveMedicine(event) {
    event.preventDefault();

    var name = document.getElementById("new-medicine-name").value;
    var dose = document.getElementById("new-medicine-dose").value;
    var time = document.getElementById("new-medicine-time").value;
    var stock = parseInt(document.getElementById("new-medicine-stock").value);
    if (isNaN(stock) || stock < 0) {
        stock = 0;
    }

    // give this medicine its own number
    medicineNumber = medicineNumber + 1;
    var id = medicineNumber;

    // work out the finish date and the days needed
    var dateValue = document.getElementById("new-medicine-date").value;
    if (dateValue === "") {
        var later = new Date();
        later.setDate(later.getDate() + 30);
        dateValue = later.toISOString().split("T")[0];
    }

    var finishDateObject = new Date(dateValue);
    var finishDate = finishDateObject.getDate() + " " + monthNames[finishDateObject.getMonth()] + " " + finishDateObject.getFullYear();
    var daysNeeded = Math.ceil((finishDateObject - new Date()) / (1000 * 60 * 60 * 24));
    if (daysNeeded < 1) {
        daysNeeded = 1;
    }
    courseDays[id] = daysNeeded;

    // make a medicine card
    var card = document.createElement("div");
    card.className = "med-card";
    card.innerHTML =
        '<div class="med-top">' +
            '<div>' +
                '<div class="med-title">' + name + '</div>' +
                '<div class="med-dose">' + dose + '</div>' +
            '</div>' +
            '<span class="med-type-badge">Medicine</span>' +
        '</div>' +
        '<div class="med-meta">Time: ' + time + '</div>' +
        '<div class="prescription-line">Medicine prescribed to take till ' + finishDate + '</div>' +
        '<div class="supply-line" id="supply-' + id + '"></div>' +
        '<div class="stock-meter">' +
            'Stock: <span id="card-stock-' + id + '">' + stock + '</span> tablets left' +
        '</div>' +
        '<button class="refill-button" onclick="refillMedicine(\'' + id + '\')">+ Refill</button>' +
        '<button class="delete-button" onclick="deleteMedicine(this)">Delete</button>';

    document.getElementById("medicine-grid").appendChild(card);
    updateSupply(id);

    // hide the "no medicines" message
    document.getElementById("no-medicines-message").style.display = "none";

    // add the same medicine to today's doses
    var doseItem = document.createElement("li");
    doseItem.className = "dose-box";
    doseItem.id = "dose-" + id;
    doseItem.innerHTML =
        '<div class="dose-time">' + time + '</div>' +
        '<div class="dose-info">' +
            '<strong>' + name + '</strong> <span>(' + dose + ')</span>' +
            '<div class="dose-stock">Stock: <span id="dose-stock-' + id + '">' + stock + '</span> tablets left</div>' +
        '</div>' +
        '<div class="dose-buttons">' +
            '<button class="take-button" onclick="takeDose(\'' + id + '\')">Take</button>' +
            '<button class="skip-button" onclick="skipDose(\'' + id + '\')">Skip</button>' +
        '</div>';
    document.getElementById("today-dose-list").appendChild(doseItem);

    closeAddMedicineForm();
}

// delete a medicine card
function deleteMedicine(button) {
    var card = button.parentNode;
    card.parentNode.removeChild(card);
    updateTopCards();
}

// refill a medicine - add tablets to the stock
function refillMedicine(id) {
    var cardStock = document.getElementById("card-stock-" + id);
    var doseStock = document.getElementById("dose-stock-" + id);
    var added = prompt("How many tablets are you adding?", "30");
    var number = parseInt(added);

    if (!isNaN(number) && number > 0) {
        var newStock = parseInt(cardStock.innerHTML) + number;
        cardStock.innerHTML = newStock;

        if (doseStock !== null) {
            doseStock.innerHTML = newStock;
        }
    }

    updateSupply(id);
}

// take a dose - stock goes down by 1, then the dose box is removed
function takeDose(id) {
    var doseBox = document.getElementById("dose-" + id);
    var name = doseBox.querySelector("strong").innerHTML;
    var doseStock = document.getElementById("dose-stock-" + id);
    var cardStock = document.getElementById("card-stock-" + id);
    var number = parseInt(doseStock.innerHTML);

    if (number > 0) {
        number = number - 1;
        doseStock.innerHTML = number;
        if (cardStock !== null) {
            cardStock.innerHTML = number;
        }
    }

    updateSupply(id);

    // record the dose that was taken
    addToHistory(name);

    removeDose(id);
}

// skip a dose - stock stays the same, then the dose box is removed
function skipDose(id) {
    removeDose(id);
}

// remove the dose box from Today's Doses
function removeDose(id) {
    var doseBox = document.getElementById("dose-" + id);
    doseBox.parentNode.removeChild(doseBox);

    // show the finished message if all doses are gone
    var doseList = document.getElementById("today-dose-list");
    if (doseList.children.length === 0) {
        var message = document.getElementById("no-medicines-message");
        message.innerHTML = "No Doses for today";
        message.style.display = "block";
    }
}

// add a taken dose to the history
function addToHistory(name) {
    var today = new Date();
    var date = today.getDate() + " " + monthNames[today.getMonth()] + " " + today.getFullYear();

    var hours = today.getHours();
    var minutes = today.getMinutes();
    if (hours < 10) {
        hours = "0" + hours;
    }
    if (minutes < 10) {
        minutes = "0" + minutes;
    }
    var time = hours + ":" + minutes;

    takenDoses.push(name + " - " + date + " at " + time);
    renderHistory();
}

// show the history list
function renderHistory() {
    var list = document.getElementById("history-list");
    list.innerHTML = "";

    for (var i = 0; i < takenDoses.length; i++) {
        var line = document.createElement("p");
        line.innerHTML = takenDoses[i];
        list.appendChild(line);
    }

    document.getElementById("history-empty").style.display = "none";
}

// show if the stock is enough for the whole course
function updateSupply(id) {
    var line = document.getElementById("supply-" + id);
    if (line === null) {
        return;
    }

    var stock = parseInt(document.getElementById("card-stock-" + id).innerHTML);

    if (stock >= courseDays[id]) {
        line.innerHTML = "Enough doses for the full course";
        line.className = "supply-line";
    } else {
        line.innerHTML = "Not enough doses - please refill soon";
        line.className = "supply-line low";
    }

    updateTopCards();
}

// count medicines that need a refill and have less than 20 tablets
function updateLowStock() {
    var supplyLines = document.querySelectorAll(".supply-line");
    var count = 0;

    for (var i = 0; i < supplyLines.length; i++) {
        if (supplyLines[i].className.indexOf("low") !== -1) {
            var id = supplyLines[i].id.replace("supply-", "");
            var stock = parseInt(document.getElementById("card-stock-" + id).innerHTML);
            if (stock < 20) {
                count = count + 1;
            }
        }
    }

    document.getElementById("low-stock-count").innerHTML = count;
}

// count all medicine cards
function updateTotalMedicines() {
    var cards = document.querySelectorAll(".med-card");
    document.getElementById("total-medicines-count").innerHTML = cards.length;
}

// show the name of the medicine that needs a refill
function updateNextRefill() {
    var supplyLines = document.querySelectorAll(".supply-line");
    var name = "";

    for (var i = 0; i < supplyLines.length; i++) {
        if (supplyLines[i].className.indexOf("low") !== -1) {
            var id = supplyLines[i].id.replace("supply-", "");
            var stock = parseInt(document.getElementById("card-stock-" + id).innerHTML);
            if (stock < 20) {
                var card = document.getElementById("card-stock-" + id).closest(".med-card");
                name = card.querySelector(".med-title").innerHTML;
                break;
            }
        }
    }

    if (name === "") {
        name = "No Data Available";
    }

    document.getElementById("next-refill-name").innerHTML = name;
}

// update all three cards at the top
function updateTopCards() {
    updateTotalMedicines();
    updateLowStock();
    updateNextRefill();
}

// ask the browser permission for pop-up reminders
function enableNotifications() {
    if ("Notification" in window) {
        Notification.requestPermission().then(function (permission) {
            document.getElementById("notification-status").innerHTML = "Notifications: " + permission;
        });
    } else {
        document.getElementById("notification-status").innerHTML = "This browser does not support notifications.";
    }
}

// show a reminder on the page and as a pop-up if allowed
function showReminder(name, time) {
    var box = document.getElementById("notification-box");
    box.innerHTML = "<strong>Time to take your dose</strong><br>" + name + " is due at " + time;
    box.style.display = "block";

    if ("Notification" in window && Notification.permission === "granted") {
        new Notification("Time to take your dose", {
            body: name + " is due at " + time
        });
    }
}

// check dose times every 30 seconds
function checkDoses() {
    var now = new Date();
    var hours = now.getHours();
    var minutes = now.getMinutes();

    if (hours < 10) {
        hours = "0" + hours;
    }
    if (minutes < 10) {
        minutes = "0" + minutes;
    }

    var currentTime = hours + ":" + minutes;
    var doses = document.querySelectorAll(".dose-box");

    for (var i = 0; i < doses.length; i++) {
        var doseTime = doses[i].querySelector(".dose-time").innerHTML;
        var id = doses[i].id.replace("dose-", "");
        var name = doses[i].querySelector("strong").innerHTML;
        var key = id + "-" + now.toDateString();

        if (doseTime === currentTime && !notified[key]) {
            notified[key] = true;
            showReminder(name, doseTime);
        }
    }
}

// check for dose reminders when the page opens
setInterval(checkDoses, 30000);
checkDoses();

// show the patient's name on the dashboard after login
var patientName = localStorage.getItem("patientName");
if (patientName) {
    document.querySelector(".greeting h2").innerHTML = "Good evening! " + patientName + " 👋";
}
