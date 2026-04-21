
document.addEventListener("DOMContentLoaded", function() {
    if (document.getElementById("eventTable")) {
        loadEvents();
        setInterval(loadEvents, 5000);
    }
});

document.getElementById("eventForm").addEventListener("submit", function(e) {
    e.preventDefault();
    const name = document.getElementById("event_name").value;
    const time = document.getElementById("event_time").value;

    fetch("add_event.php", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `event_name=${name}&event_time=${time}`
    }).then(() => {
        document.getElementById("eventForm").reset();
        window.location.href = "events.php";
    });
});

function loadEvents() {
    fetch("get_events.php")
    .then(response => response.json())
    .then(data => {
        let table = "";
        data.forEach((event, index) => {
            table += `<tr>
                <td>${index + 1}</td>
                <td>${event.event_name}</td>
                <td>${event.event_time}</td>
                <td>${event.status}</td>
                <td>
                    <button onclick="deleteEvent(${event.id})">Delete</button>
                </td>
            </tr>`;
        });
        document.getElementById("eventTable").innerHTML = table;
    });
}

function deleteEvent(id) {
    fetch("delete_event.php?id=" + id)
    .then(() => loadEvents());
}
