// Feedback Widget Script - Can be embedded in client websites
// This script enables element selection and screenshot capture

(function () {
    // Check if already initialized
    if (window.__DEVHUB_FEEDBACK_INITIALIZED__) return;
    window.__DEVHUB_FEEDBACK_INITIALIZED__ = true;

    // Listen for messages from parent (feedback page)
    window.addEventListener("message", function (event) {
        if (event.data.type === "CAPTURE_SCREENSHOT") {
            captureScreenshot();
        } else if (event.data.type === "ENABLE_SELECTION") {
            enableElementSelection();
        } else if (event.data.type === "DISABLE_SELECTION") {
            disableElementSelection();
        }
    });

    // Element selection
    let isSelectionEnabled = false;
    let highlightOverlay = null;

    function enableElementSelection() {
        isSelectionEnabled = true;
        document.body.style.cursor = "crosshair";

        // Create highlight overlay
        highlightOverlay = document.createElement("div");
        highlightOverlay.id = "devhub-highlight";
        highlightOverlay.style.cssText = `
      position: fixed;
      pointer-events: none;
      border: 2px solid #0066FF;
      background: rgba(0, 102, 255, 0.1);
      z-index: 999999;
      transition: all 0.1s ease;
    `;
        document.body.appendChild(highlightOverlay);

        document.addEventListener("mousemove", handleMouseMove);
        document.addEventListener("click", handleClick, true);
    }

    function disableElementSelection() {
        isSelectionEnabled = false;
        document.body.style.cursor = "";

        if (highlightOverlay) {
            highlightOverlay.remove();
            highlightOverlay = null;
        }

        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("click", handleClick, true);
    }

    function handleMouseMove(e) {
        if (!isSelectionEnabled || !highlightOverlay) return;

        const element = document.elementFromPoint(e.clientX, e.clientY);
        if (element && element !== highlightOverlay) {
            const rect = element.getBoundingClientRect();
            highlightOverlay.style.top = rect.top + "px";
            highlightOverlay.style.left = rect.left + "px";
            highlightOverlay.style.width = rect.width + "px";
            highlightOverlay.style.height = rect.height + "px";
        }
    }

    function handleClick(e) {
        if (!isSelectionEnabled) return;

        e.preventDefault();
        e.stopPropagation();

        const element = document.elementFromPoint(e.clientX, e.clientY);
        if (element && element !== highlightOverlay) {
            const selector = getUniqueSelector(element);
            const info = getElementInfo(element);

            window.parent.postMessage(
                {
                    type: "ELEMENT_SELECTED",
                    selector: selector,
                    info: info,
                },
                "*"
            );

            disableElementSelection();
        }
    }

    function getUniqueSelector(element) {
        if (element.id) {
            return "#" + element.id;
        }

        let path = [];
        while (element && element.nodeType === Node.ELEMENT_NODE) {
            let selector = element.nodeName.toLowerCase();

            if (element.id) {
                selector = "#" + element.id;
                path.unshift(selector);
                break;
            }

            if (element.className) {
                const classes = element.className.toString().trim().split(/\s+/);
                if (classes.length > 0 && classes[0]) {
                    selector += "." + classes.slice(0, 2).join(".");
                }
            }

            let sibling = element;
            let nth = 1;
            while ((sibling = sibling.previousElementSibling)) {
                if (sibling.nodeName.toLowerCase() === element.nodeName.toLowerCase()) {
                    nth++;
                }
            }

            if (nth > 1) {
                selector += ":nth-of-type(" + nth + ")";
            }

            path.unshift(selector);
            element = element.parentNode;

            if (path.length > 4) break;
        }

        return path.join(" > ");
    }

    function getElementInfo(element) {
        const rect = element.getBoundingClientRect();
        const styles = window.getComputedStyle(element);

        return {
            tagName: element.tagName.toLowerCase(),
            id: element.id || null,
            className: element.className.toString() || null,
            textContent: element.textContent?.substring(0, 100) || null,
            href: element.href || null,
            src: element.src || null,
            alt: element.alt || null,
            placeholder: element.placeholder || null,
            type: element.type || null,
            width: Math.round(rect.width),
            height: Math.round(rect.height),
            fontSize: styles.fontSize,
            color: styles.color,
            backgroundColor: styles.backgroundColor,
        };
    }

    // Screenshot capture using html2canvas
    async function captureScreenshot() {
        try {
            // Dynamically load html2canvas if not available
            if (typeof html2canvas === "undefined") {
                await loadScript(
                    "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"
                );
            }

            // Capture the screenshot
            const canvas = await html2canvas(document.body, {
                useCORS: true,
                allowTaint: true,
                scale: 1,
                logging: false,
                windowWidth: document.documentElement.scrollWidth,
                windowHeight: document.documentElement.scrollHeight,
            });

            const screenshot = canvas.toDataURL("image/png");

            window.parent.postMessage(
                {
                    type: "SCREENSHOT_CAPTURED",
                    screenshot: screenshot,
                },
                "*"
            );
        } catch (error) {
            console.error("Screenshot capture failed:", error);
            window.parent.postMessage(
                {
                    type: "SCREENSHOT_ERROR",
                    error: error.message,
                },
                "*"
            );
        }
    }

    function loadScript(src) {
        return new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = src;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    // Auto-initialize if in iframe
    if (window !== window.parent) {
        console.log("DevHub Feedback Widget initialized");
    }
})();
