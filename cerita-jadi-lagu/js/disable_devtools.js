/***************************************************************************/
/*                                                                         */
/*  This script code was created by Rudy Gunawan,ST.                       */
/*  Lombok Network Engineer                                                */
/*  http://lomboknetworking.blogspot.com                                   */
/*                                                                         */
/***************************************************************************/
(function () {
    "use strict";

    // Prevent duplicate initialization
    if (window.__lombokSecurityInitialized) return;
    window.__lombokSecurityInitialized = true;

    // ============================================
    // 1. DISABLE RIGHT CLICK
    // ============================================

    window.addEventListener("contextmenu", function (event) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return false;
    }, true);

    // ============================================
    // 2. BLOCK SELECTED KEYBOARD SHORTCUTS
    // ============================================

    window.addEventListener("keydown", function (event) {

        const key = event.key.toLowerCase();

        const blocked =
            (event.ctrlKey && ["u", "s", "j", "i"].includes(key)) ||
            (event.ctrlKey && event.shiftKey &&
                ["i", "j", "c"].includes(key)) ||
            event.key === "F12";

        if (blocked) {
            event.preventDefault();
            event.stopImmediatePropagation();
            return false;
        }

    }, true);

    // ============================================
    // 3. DISABLE IMAGE DRAGGING
    // ============================================

    window.addEventListener("dragstart", function (event) {

        if (event.target.closest("img")) {
            event.preventDefault();
        }

    }, true);

    // ============================================
    // 4. INITIALIZATION MESSAGE
    // ============================================

    console.info(
        "Lombok Networking Security Protection Initialized."
    );

})();
