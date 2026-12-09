"use strict";

/* ==========================================
   TEXAS THETA TAU
   UNIVERSAL WEBSITE HEADER
   ========================================== */

document.addEventListener("DOMContentLoaded", function () {

    const placeholder = document.getElementById("site-header");

    if (!placeholder) {
        return;
    }

    document.body.classList.add("tt-has-shared-header");

    const header = document.createElement("header");

    header.className = "tt-shared-header";

    header.innerHTML = `

        <nav class="tt-shared-nav"
             aria-label="Main navigation">

            <!-- CHAPTER BRANDING -->

            <a href="index.html"
               class="tt-shared-brand"
               aria-label="Texas Theta Tau Home">

                <span class="tt-shared-mark">
                    ΘΤ
                </span>

                <span>

                    <span class="tt-shared-name">
                        Texas Theta Tau
                    </span>

                    <span class="tt-shared-subtitle">
                        Psi Beta · UT Austin
                    </span>

                </span>

            </a>

            <!-- MOBILE MENU BUTTON -->

            <button class="tt-shared-toggle"
                    id="shared-menu-toggle"
                    type="button"
                    aria-label="Toggle navigation"
                    aria-controls="shared-nav-content"
                    aria-expanded="false">

                ☰

            </button>

            <div class="tt-shared-content"
                 id="shared-nav-content">

                <!-- MAIN NAVIGATION LINKS -->

                <div class="tt-shared-links">

                    <a href="index.html">
                        Home
                    </a>

                    <a href="about.html">
                        About
                    </a>

                    <!-- MEMBERS DROPDOWN -->

                    <details class="tt-shared-dropdown">

                        <summary>
                            Members
                        </summary>

                        <div class="tt-shared-dropdown-menu">

                            <a href="actives.html">
                                Active Members
                            </a>

                            <a href="officers.html">
                                Officers
                            </a>

                            <a href="alumni.html">
                                Alumni
                            </a>

                        </div>

                    </details>

                    <a href="https://thetatau.org/"
                        target="_blank"
                        rel="noopener noreferrer">
                        Nationals
                    </a>

                    <a href="donations.html">
                        Donations
                    </a>

                    <a href="officers.html#contact">
                        Contact
                    </a>

                    <!-- RUSH BUTTON -->

                    <a href="rush.html"
                       class="tt-shared-rush">

                        Rush Theta Tau

                    </a>

                </div>

                <!-- SOCIAL MEDIA ICONS -->

                <div class="tt-shared-socials"
                     aria-label="Social media">

                    <!-- FACEBOOK -->

                    <a href="https://www.facebook.com/ThetaTauPsiBeta"
                       target="_blank"
                       rel="noopener noreferrer"
                       aria-label="Facebook"
                       title="Facebook">

                        <svg viewBox="0 0 24 24"
                             aria-hidden="true">

                            <path d="M14 8h3V4h-3c-3.3 0-5
                            2-5 5v3H6v4h3v8h4v-8h3l1-4h-4V9c0-.7.3-1 1-1z"/>

                        </svg>

                    </a>

                    <!-- INSTAGRAM -->

                    <a href="https://www.instagram.com/texasthetatau/"
                       target="_blank"
                       rel="noopener noreferrer"
                       aria-label="Instagram"
                       title="Instagram">

                        <svg viewBox="0 0 24 24"
                             aria-hidden="true">

                            <rect x="3"
                                  y="3"
                                  width="18"
                                  height="18"
                                  rx="5"
                                  fill="none"
                                  stroke="currentColor"
                                  stroke-width="2"/>

                            <circle cx="12"
                                    cy="12"
                                    r="4"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="2"/>

                            <circle cx="17.5"
                                    cy="6.5"
                                    r="1.3"/>

                        </svg>

                    </a>

                    <!-- LINKEDIN -->

                    <a href="https://www.linkedin.com/in/theta-tau-psi-beta-chapter-36a352355/"
                       target="_blank"
                       rel="noopener noreferrer"
                       aria-label="LinkedIn"
                       title="LinkedIn">

                        <svg viewBox="0 0 24 24"
                             aria-hidden="true">

                            <path d="M5 8H2v14h3V8z
                            M3.5 2a2 2 0 1 0 0 4
                            2 2 0 0 0 0-4z
                            M10 8H7v14h4v-7.5
                            c0-2 1-3 2.5-3s2.5 1 2.5 3V22h4v-8.5
                            C20 9.8 18.2 8 15 8
                            c-2 0-3.2 1-4 2V8z"/>

                        </svg>

                    </a>

                    <!-- X / TWITTER -->

                    <a href="https://twitter.com/TexasThetaTau"
                       target="_blank"
                       rel="noopener noreferrer"
                       aria-label="X / Twitter"
                       title="X / Twitter">

                        <svg viewBox="0 0 24 24"
                             aria-hidden="true">

                            <path d="M18.9 2H22
                            l-6.8 7.8L23.2 22h-6.3
                            l-4.9-7.2L5.7 22H2.6
                            l7.9-9L.8 2h6.5l4.5 6.6L18.9 2z
                            M17.8 20h1.7L6.3 4H4.5L17.8 20z"/>

                        </svg>

                    </a>

                </div>

            </div>

        </nav>

    `;

    /* Replace placeholder with universal header */

    placeholder.replaceWith(header);

    /* ==========================================
       MOBILE NAVIGATION
       ========================================== */

    const toggle = document.getElementById(
        "shared-menu-toggle"
    );

    const content = document.getElementById(
        "shared-nav-content"
    );

    const dropdown = header.querySelector(
        ".tt-shared-dropdown"
    );

    function closeMenu() {

        content.classList.remove("is-open");

        toggle.setAttribute(
            "aria-expanded",
            "false"
        );

        dropdown.open = false;

    }

    toggle.addEventListener("click", function () {

        const isOpen = content.classList.toggle("is-open");

        toggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        if (!isOpen) {
            dropdown.open = false;
        }

    });

    /* Close menu when selecting a page */

    content.querySelectorAll("a").forEach(function (link) {

        link.addEventListener("click", function () {

            closeMenu();

        });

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

    /* Escape key accessibility */

    document.addEventListener("keydown", function (event) {

        if (event.key !== "Escape") {
            return;
        }

        if (dropdown.open) {

            dropdown.open = false;

            dropdown.querySelector("summary").focus();

        } else if (content.classList.contains("is-open")) {

            closeMenu();

            toggle.focus();

        }

    });

    /* Reset menu when resizing to desktop */

    const desktop = window.matchMedia(
        "(min-width: 1181px)"
    );

    desktop.addEventListener("change", closeMenu);

    /* ==========================================
       IDENTIFY THE CURRENT PAGE
       ========================================== */

    const currentPage =
        window.location.pathname.split("/").pop() ||
        "index.html";

    header.querySelectorAll(".tt-shared-links a").forEach(
        function (link) {

            const destination = link.getAttribute("href");

            if (destination === currentPage) {

                link.setAttribute(
                    "aria-current",
                    "page"
                );

            }

        }
    );

});