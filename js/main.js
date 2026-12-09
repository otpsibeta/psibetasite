"use strict";

/* =========================
   TEXAS THETA TAU
   SHARED WEBSITE JAVASCRIPT
   ========================= */

document.addEventListener("DOMContentLoaded", function () {

    initializeMembers();
    initializeOfficers();
    initializeRushEvents();

});

/* =========================
   HELPER FUNCTIONS
   ========================= */

function cleanText(value) {

    if (value === null || value === undefined) {
        return "";
    }

    return String(value).trim();

}

function normalizeText(value) {

    return cleanText(value).toLocaleLowerCase();

}

function createElement(tag, className, content) {

    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (content !== undefined && content !== null) {
        element.textContent = content;
    }

    return element;

}

async function loadJSON(path) {

    const response = await fetch(path);

    if (!response.ok) {
        throw new Error("HTTP error: " + response.status);
    }

    return response.json();

}

function getGraduationYear(member) {

    return cleanText(
        member.graduation_year ||
        member.grad_year ||
        member.graduationYear ||
        member.class_year
    );

}

/* =========================
   IMAGE HANDLING
   ========================= */

function createMemberImage(member, className) {

    const image = createElement("img", className);

    const imageName = cleanText(member.img);

    image.src = imageName
        ? "img/members/" + encodeURIComponent(imageName)
        : "img/missing.png";

    image.alt = member.name
        ? "Portrait of " + cleanText(member.name)
        : "Member portrait";

    image.loading = "lazy";
    image.decoding = "async";

    image.addEventListener("error", function () {

        if (!image.src.endsWith("/img/missing.png")) {
            image.src = "img/missing.png";
        }

    }, {
        once: true
    });

    return image;

}

/* =========================
   MOBILE NAVIGATION
   ========================= */

function initializeNavigation() {

    const header = document.querySelector(".tt-header");

    const toggle = document.getElementById(
        "tt-menu-toggle"
    );

    const links = document.getElementById(
        "tt-nav-links"
    );

    const dropdown = document.querySelector(
        ".tt-nav-dropdown"
    );

    if (!header || !toggle || !links || !dropdown) {
        return;
    }

    header.classList.add("tt-enhanced");

    function closeMenu() {

        links.classList.remove("is-open");

        toggle.setAttribute(
            "aria-expanded",
            "false"
        );

    }

    toggle.addEventListener("click", function () {

        const open = links.classList.toggle("is-open");

        toggle.setAttribute(
            "aria-expanded",
            String(open)
        );

        if (!open) {
            dropdown.open = false;
        }

    });

    /* Close dropdown when clicking outside */

    document.addEventListener("click", function (event) {

        if (!dropdown.contains(event.target)) {
            dropdown.open = false;
        }

        if (!header.contains(event.target)) {
            closeMenu();
        }

    });

    /* Keyboard navigation */

    document.addEventListener("keydown", function (event) {

        if (event.key !== "Escape") {
            return;
        }

        if (dropdown.open) {

            dropdown.open = false;

            dropdown.querySelector("summary").focus();

        } else if (links.classList.contains("is-open")) {

            closeMenu();
            toggle.focus();

        }

    });

    /* Reset navigation at desktop breakpoint */

    const desktop = window.matchMedia(
        "(min-width: 821px)"
    );

    function resetNavigation() {

        closeMenu();
        dropdown.open = false;

    }

    if (desktop.addEventListener) {

        desktop.addEventListener(
            "change",
            resetNavigation
        );

    } else if (desktop.addListener) {

        desktop.addListener(resetNavigation);

    }

}

/* =========================
   MEMBER BADGES
   ========================= */

function createMemberBadges(member, showOfficerLetters) {

    const badges = createElement(
        "div",
        "tt-badges"
    );

    /* Member Pin */

    if (cleanText(member.pin)) {

        badges.appendChild(

            createElement(
                "span",
                "tt-tag",
                "#" + cleanText(member.pin)
            )

        );

    }

    /* Officer Letters */

    if (
        showOfficerLetters &&
        cleanText(member.officer_letters)
    ) {

        badges.appendChild(

            createElement(
                "span",
                "tt-tag tt-tag--gold",
                cleanText(member.officer_letters)
            )

        );

    }

    return badges;

}

/* =========================
   MEMBER DIRECTORY CARDS
   ========================= */

function createDirectoryCard(member, isActive) {

    const article = createElement(
        "article",
        "tt-member-card"
    );

    /* Active Member Portrait */

    if (isActive) {

        article.appendChild(

            createMemberImage(
                member,
                "tt-member-image"
            )

        );

    }

    const body = createElement(
        "div",
        "tt-member-body"
    );

    /* Pin and Officer Letters */

    const badges = createMemberBadges(
        member,
        isActive
    );

    if (badges.childElementCount) {
        body.appendChild(badges);
    }

    /* Member Name */

    body.appendChild(

        createElement(
            "h2",
            "",
            cleanText(member.name) || "Member"
        )

    );

    /* Pledge Name */

    if (cleanText(member.pledge_name)) {

        body.appendChild(

            createElement(
                "p",
                "tt-member-meta",
                "“" + cleanText(member.pledge_name) + "”"
            )

        );

    }

    /* Pledge Class */

    if (cleanText(member.pledge_class)) {

        body.appendChild(

            createElement(
                "p",
                "tt-member-meta",
                cleanText(member.pledge_class)
            )

        );

    }

    /* Engineering Major */

    if (isActive && cleanText(member.major)) {

        body.appendChild(

            createElement(
                "p",
                "tt-member-meta",
                cleanText(member.major)
            )

        );

    }

    /* Graduation Year */

    const graduationYear = getGraduationYear(member);

    if (graduationYear) {

        body.appendChild(

            createElement(
                "p",
                "tt-member-meta",
                "Class of " + graduationYear
            )

        );

    }

    article.appendChild(body);

    return article;

}

/* =========================
   FILTER DROPDOWN OPTIONS
   ========================= */

function populateFilterOptions(select, values) {

    if (!select) {
        return;
    }

    const uniqueValues = [

        ...new Set(
            values.map(cleanText).filter(Boolean)
        )

    ];

    uniqueValues.sort(function (a, b) {

        return a.localeCompare(
            b,
            undefined,
            {
                numeric: true
            }
        );

    });

    uniqueValues.forEach(function (value) {

        select.add(

            new Option(
                value,
                value
            )

        );

    });

    /* Hide filters when the JSON does not contain data */

    if (!uniqueValues.length) {

        const container = select.closest(".tt-filter");

        if (container) {
            container.hidden = true;
        }

    }

}

/* =========================
   ACTIVE AND ALUMNI DIRECTORY
   ========================= */

async function initializeMembers() {

    const activeGrid = document.getElementById(
        "actives-list"
    );

    const alumniGrid = document.getElementById(
        "alumni-list"
    );

    const grid = activeGrid || alumniGrid;

    if (!grid) {
        return;
    }

    const isActive = Boolean(activeGrid);

    const kind = isActive
        ? "actives"
        : "alumni";

    const search = document.getElementById(
        "member-search"
    );

    const pledgeFilter = document.getElementById(
        "pledge-filter"
    );

    const majorFilter = document.getElementById(
        "major-filter"
    );

    const yearFilter = document.getElementById(
        "year-filter"
    );

    const status = document.getElementById(
        "member-status"
    );

    const filterContainer = document.getElementById(
        "member-filters"
    );

    const clearButton = document.getElementById(
        "clear-filters"
    );

    if (
        !search ||
        !pledgeFilter ||
        !status ||
        !filterContainer ||
        !clearButton
    ) {
        return;
    }

    let members = [];

    /* =========================
       RENDER DIRECTORY
       ========================= */

    function renderMembers() {

        const query = normalizeText(search.value);

        const matchingMembers = members.filter(
            function (member) {

                const searchableText = [

                    member.name,
                    member.pin,
                    member.pledge_name,
                    member.pledge_class,
                    member.major,
                    member.officer_letters,
                    getGraduationYear(member)

                ].map(normalizeText).join(" ");

                const matchesSearch =
                    !query ||
                    searchableText.includes(query);

                const matchesPledge =
                    !pledgeFilter.value ||
                    cleanText(member.pledge_class) ===
                    pledgeFilter.value;

                const matchesMajor =
                    !majorFilter ||
                    !majorFilter.value ||
                    cleanText(member.major) ===
                    majorFilter.value;

                const matchesYear =
                    !yearFilter ||
                    !yearFilter.value ||
                    getGraduationYear(member) ===
                    yearFilter.value;

                return (
                    matchesSearch &&
                    matchesPledge &&
                    matchesMajor &&
                    matchesYear
                );

            }
        );

        const fragment = document.createDocumentFragment();

        matchingMembers.forEach(function (member) {

            fragment.appendChild(

                createDirectoryCard(
                    member,
                    isActive
                )

            );

        });

        grid.replaceChildren(fragment);

        const label = isActive
            ? "members"
            : "alumni";

        if (matchingMembers.length) {

            status.textContent =
                "Showing " +
                matchingMembers.length +
                " of " +
                members.length +
                " " +
                label +
                ".";

        } else if (members.length) {

            status.textContent =
                "No matching records. Try another search or clear the filters.";

        } else {

            status.textContent =
                "No records are currently available.";

        }

    }

    /* =========================
       SEARCH AND FILTER EVENTS
       ========================= */

    search.addEventListener(
        "input",
        renderMembers
    );

    [

        pledgeFilter,
        majorFilter,
        yearFilter

    ].filter(Boolean).forEach(function (select) {

        select.addEventListener(
            "change",
            renderMembers
        );

    });

    clearButton.addEventListener("click", function () {

        search.value = "";

        [

            pledgeFilter,
            majorFilter,
            yearFilter

        ].filter(Boolean).forEach(function (select) {

            select.value = "";

        });

        renderMembers();

        search.focus();

    });

    /* =========================
       LOAD MEMBER JSON DATA
       ========================= */

    try {

        const data = await loadJSON(
            "data/" + kind + ".json"
        );

        const records = Array.isArray(data)
            ? data
            : data[kind];

        if (!Array.isArray(records)) {

            throw new Error(
                "Invalid directory data format."
            );

        }

        members = records.filter(function (member) {

            return member &&
                typeof member === "object";

        });

        /* Populate Pledge Class Filter */

        populateFilterOptions(

            pledgeFilter,

            members.map(function (member) {

                return member.pledge_class;

            })

        );

        /* Populate Major Filter */

        if (majorFilter) {

            populateFilterOptions(

                majorFilter,

                members.map(function (member) {

                    return member.major;

                })

            );

        }

        /* Populate Graduation Year Filter */

        if (yearFilter) {

            populateFilterOptions(

                yearFilter,

                members.map(getGraduationYear)

            );

        }

        filterContainer.hidden = false;

        renderMembers();

    } catch (error) {

        console.error(
            "Member directory error:",
            error
        );

        status.textContent =
            "The directory could not be loaded. Please refresh or try again later.";

    }

}

/* =========================
   OFFICER CARD GENERATOR
   ========================= */

function createOfficerCard(member) {

    const card = createElement(
        "article",
        "officer-frame"
    );

    /* Officer Portrait */

    card.appendChild(

        createMemberImage(
            member,
            "officer-img"
        )

    );

    /* Officer Position */

    card.appendChild(

        createElement(
            "span",
            "officer-pos",
            cleanText(member.position)
        )

    );

    /* Officer Name */

    card.appendChild(

        createElement(
            "h3",
            "",
            cleanText(member.name) || "Officer"
        )

    );

    /* Officer Information */

    const information = createElement(
        "ul",
        "officer-ul officer-data"
    );

    [

        member.pledge_class,
        member.major

    ].map(cleanText).filter(Boolean).forEach(
        function (value) {

            information.appendChild(

                createElement(
                    "li",
                    "",
                    value
                )

            );

        }
    );

    /* Officer Email */

    const email = cleanText(member.email);

    const emailName = cleanText(
        member["email-name"]
    );

    let emailHref = "";

    if (email.toLowerCase().startsWith("mailto:")) {

        emailHref = email;

    } else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

        emailHref = "mailto:" + email;

    }

    if (emailHref) {

        const emailItem = createElement("li");

        const link = createElement(

            "a",

            "",

            emailName ||
            email.replace(/^mailto:/i, "")

        );

        link.href = emailHref;

        emailItem.appendChild(link);

        information.appendChild(emailItem);

    } else if (emailName) {

        information.appendChild(

            createElement(
                "li",
                "",
                emailName
            )

        );

    }

    if (information.childElementCount) {

        card.appendChild(information);

    }

    /* Member Badges */

    const badges = createMemberBadges(
        member,
        true
    );

    if (badges.childElementCount) {

        card.appendChild(badges);

    }

    return card;

}

/* =========================
   RENDER OFFICERS
   ========================= */

function renderOfficerGroup(records, gridId, statusId) {

    const grid = document.getElementById(gridId);

    const status = document.getElementById(statusId);

    if (!grid || !status) {
        return;
    }

    if (!Array.isArray(records)) {

        status.textContent =
            "Leadership data is unavailable.";

        return;

    }

    const fragment = document.createDocumentFragment();

    records.filter(function (member) {

        return member &&
            typeof member === "object";

    }).forEach(function (member) {

        fragment.appendChild(

            createOfficerCard(member)

        );

    });

    grid.replaceChildren(fragment);

    if (grid.childElementCount) {

        status.textContent = "";
        status.hidden = true;

    } else {

        status.textContent =
            "No records are currently available.";

        status.hidden = false;

    }

}

/* =========================
   LOAD OFFICER JSON DATA
   ========================= */

async function initializeOfficers() {

    const grid = document.getElementById(
        "officers-list"
    );

    if (!grid) {
        return;
    }

    try {

        const data = await loadJSON(
            "data/officers.json"
        );

        /* Chapter Officers */

        renderOfficerGroup(

            data.officers,

            "officers-list",

            "officer-status"

        );

        /* Committee Heads */

        renderOfficerGroup(

            data.comm_heads,

            "committee-heads-list",

            "committee-status"

        );

    } catch (error) {

        console.error(
            "Officer directory error:",
            error
        );

        [

            "officer-status",
            "committee-status"

        ].forEach(function (id) {

            const status = document.getElementById(id);

            if (status) {

                status.textContent =
                    "Leadership data could not be loaded. Please try again later.";

            }

        });

    }

}

/* =========================
   RUSH EVENT GENERATOR
   ========================= */

function createRushEvent(event) {

    const row = createElement(
        "article",
        "rush-event"
    );

    /* Event Date */

    const date = createElement(

        "div",

        "rush-event-date",

        cleanText(event.date) || "Date TBA"

    );

    /* Event Time */

    date.appendChild(

        createElement(
            "small",
            "",
            cleanText(event.time) || "Time TBA"
        )

    );

    /* Event Content */

    const content = createElement("div");

    content.appendChild(

        createElement(
            "h3",
            "",
            cleanText(event.type) || "Rush Event"
        )

    );

    const location =
        cleanText(event.location) ||
        "Location TBA";

    /* Validate Google Maps URL */

    let mapURL = "";

    try {

        const parsedURL = new URL(
            cleanText(event.gmaps)
        );

        if (
            parsedURL.protocol === "https:" ||
            parsedURL.protocol === "http:"
        ) {

            mapURL = parsedURL.href;

        }

    } catch (error) {

        mapURL = "";

    }

    /* Event Location */

    if (mapURL) {

        const link = createElement(
            "a",
            "",
            location
        );

        link.href = mapURL;

        link.target = "_blank";

        link.rel = "noopener noreferrer";

        content.appendChild(link);

    } else {

        content.appendChild(

            createElement(
                "p",
                "",
                location
            )

        );

    }

    row.appendChild(date);

    row.appendChild(content);

    return row;

}

/* =========================
   LOAD RUSH EVENTS
   ========================= */

async function initializeRushEvents() {

    const grid = document.getElementById(
        "open-table-body"
    );

    const status = document.getElementById(
        "event-status"
    );

    if (!grid || !status) {
        return;
    }

    try {

        const data = await loadJSON(
            "data/rush.json"
        );

        if (!Array.isArray(data.open_rush_events)) {

            throw new Error(
                "Invalid rush event data."
            );

        }

        const events = data.open_rush_events.filter(
            function (event) {

                return event &&
                    typeof event === "object";

            }
        );

        const fragment = document.createDocumentFragment();

        events.forEach(function (event) {

            fragment.appendChild(

                createRushEvent(event)

            );

        });

        grid.replaceChildren(fragment);

        if (events.length) {

            status.textContent = "";

            status.hidden = true;

        } else {

            status.textContent =
                "No events are currently listed.";

        }

    } catch (error) {

        console.error(
            "Rush schedule error:",
            error
        );

        status.textContent =
            "The schedule could not be loaded. Please contact recruitment for updates.";

    }

}