(() => {
  if (window.__baselineSurveyContentLoaded) {
    return;
  }
  window.__baselineSurveyContentLoaded = true;

  const norm = (str) => (str || "").replace(/\s+/g, " ").trim().toLowerCase();

  const isVisible = (el) => {
    if (!el || el.disabled) return false;
    const style = window.getComputedStyle(el);
    if (
      style.display === "none" ||
      style.visibility === "hidden" ||
      style.opacity === "0"
    ) {
      return false;
    }
    return el.getClientRects().length > 0;
  };

  const getElementText = (el) => {
    if (el.tagName === "INPUT") {
      return norm(el.value || el.getAttribute("aria-label") || el.title);
    }
    return norm(el.innerText || el.textContent || el.getAttribute("aria-label"));
  };

  const findElementByText = (candidates, { exactOnly = false } = {}) => {
    const targets = candidates.map(norm);
    const prioritySelectors =
      'a, button, [role="button"], [role="tab"], [role="menuitem"], .nav-link, input[type="button"], input[type="submit"]';
    const fallbackSelectors = "li, span, div";

    const searchIn = (selector) => {
      const elements = Array.from(document.querySelectorAll(selector)).filter(isVisible);

      const exact = elements.filter((el) => targets.includes(getElementText(el)));
      if (exact.length > 0) {
        return exact[exact.length - 1];
      }

      if (exactOnly) return null;

      const partial = elements.filter((el) => {
        const txt = getElementText(el);
        return txt && targets.some((t) => txt.includes(t));
      });
      if (partial.length > 0) {
        return partial[partial.length - 1];
      }
      return null;
    };

    return searchIn(prioritySelectors) || searchIn(fallbackSelectors);
  };

  const clickElementByText = (textOrList, opts = {}) => {
    const list = Array.isArray(textOrList) ? textOrList : [textOrList];
    const el = findElementByText(list, opts);
    if (!el) return null;
    el.scrollIntoView({ behavior: "instant", block: "center" });
    el.click();
    return el;
  };

  const findPhoneInput = () => {
    const placeholderMatch = Array.from(
      document.querySelectorAll('input[placeholder*="Phone" i]')
    ).find(isVisible);
    if (placeholderMatch) return placeholderMatch;

    const inputs = Array.from(document.querySelectorAll("input")).filter((el) => {
      if (!isVisible(el)) return false;
      const type = (el.getAttribute("type") || "text").toLowerCase();
      return ["text", "number", "tel", "search", ""].includes(type);
    });

    if (inputs.length === 0) return null;

    const keywordMatch = inputs.find((el) => {
      const labelText = el.labels
        ? Array.from(el.labels).map((l) => l.textContent).join(" ")
        : "";
      const hay = norm(
        [
          el.name,
          el.id,
          el.placeholder,
          el.getAttribute("aria-label"),
          labelText
        ].join(" ")
      );
      return (
        hay.includes("phone") ||
        hay.includes("number") ||
        hay.includes("mobile") ||
        hay.includes("id")
      );
    });

    return keywordMatch || inputs[0];
  };

  const waitForCondition = (predicate, timeoutMs = 10000, intervalMs = 250) => {
    return new Promise((resolve) => {
      const immediate = predicate();
      if (immediate) {
        resolve(immediate);
        return;
      }

      let settled = false;
      const done = (val) => {
        if (settled) return;
        settled = true;
        observer.disconnect();
        clearInterval(poller);
        clearTimeout(timer);
        resolve(val);
      };

      const observer = new MutationObserver(() => {
        const hit = predicate();
        if (hit) done(hit);
      });

      if (document.body) {
        observer.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true
        });
      }

      const poller = setInterval(() => {
        const hit = predicate();
        if (hit) done(hit);
      }, intervalMs);

      const timer = setTimeout(() => done(null), timeoutMs);
    });
  };

  async function executeStep(step, currentNumber, stepDelaySec = 2) {
    if (step === "GOTO_BASELINE") {
      const alreadyOnBaseline =
        Boolean(findElementByText(["Person Details"])) || Boolean(findPhoneInput());
      if (alreadyOnBaseline) {
        return {
          ok: true,
          skipped: true,
          detail: 'Already on Baseline Survey page; proceeding to "Person Details".'
        };
      }

      const clicked = await waitForCondition(
        () => clickElementByText(["Baseline Survey"]),
        5000,
        250
      );
      if (!clicked) {
        return {
          ok: false,
          error: 'Could not find navbar item containing "Baseline Survey".'
        };
      }
      return { ok: true, detail: 'Clicked "Baseline Survey".' };
    }

    if (step === "GOTO_DETAILS") {
      const clicked = await waitForCondition(
        () => clickElementByText(["Person Details"]),
        6000,
        250
      );
      if (!clicked) {
        return {
          ok: false,
          error: 'Could not find navbar item containing "Person Details".'
        };
      }
      return { ok: true, detail: 'Clicked "Person Details".' };
    }

    if (step === "ENTER_NUMBER") {
      const inputEl = await waitForCondition(findPhoneInput, 6000, 250);
      if (!inputEl) {
        return {
          ok: false,
          error: 'Could not find input matching placeholder "Phone number..." (input[placeholder*="Phone" i]).'
        };
      }

      inputEl.scrollIntoView({ behavior: "instant", block: "center" });
      inputEl.focus();

      const nativeSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        "value"
      )?.set;
      if (nativeSetter) {
        nativeSetter.call(inputEl, currentNumber);
      } else {
        inputEl.value = currentNumber;
      }

      inputEl.dispatchEvent(new Event("input", { bubbles: true }));
      inputEl.dispatchEvent(new Event("change", { bubbles: true }));

      let formSubmitted = false;
      let domMutated = false;
      const parentForm = inputEl.form;

      const onFormSubmit = () => {
        formSubmitted = true;
      };
      if (parentForm) {
        parentForm.addEventListener("submit", onFormSubmit, { once: true });
      }

      const mutationWatcher = new MutationObserver(() => {
        domMutated = true;
      });
      if (document.body) {
        mutationWatcher.observe(document.body, { childList: true, subtree: true });
      }

      const enterInit = {
        key: "Enter",
        code: "Enter",
        keyCode: 13,
        which: 13,
        bubbles: true,
        cancelable: true
      };
      inputEl.dispatchEvent(new KeyboardEvent("keydown", enterInit));
      inputEl.dispatchEvent(new KeyboardEvent("keypress", enterInit));
      inputEl.dispatchEvent(new KeyboardEvent("keyup", enterInit));

      await new Promise((r) => setTimeout(r, 400));
      mutationWatcher.disconnect();
      if (parentForm) {
        parentForm.removeEventListener("submit", onFormSubmit);
      }

      if (!formSubmitted && !domMutated && parentForm) {
        try {
          if (typeof parentForm.requestSubmit === "function") {
            parentForm.requestSubmit();
          } else {
            parentForm.submit();
          }
        } catch (_) {
          // Ignore if blocked by framework validation
        }
      }

      return {
        ok: true,
        detail: `Entered "${currentNumber}" into phone input and triggered lookup.`
      };
    }

    if (step === "FINAL_SUBMIT") {
      const waitMs = Math.max(1000, (Number(stepDelaySec) || 2) * 1000);
      await new Promise((r) => setTimeout(r, waitMs));

      const findFinalSubmitBtn = () =>
        findElementByText(["Final Submit"], { exactOnly: true }) ||
        findElementByText(["Final Submit"]);

      const submitEl = await waitForCondition(findFinalSubmitBtn, 10000, 250);
      if (!submitEl) {
        return {
          ok: false,
          error: 'Timed out (10s) waiting for "Final Submit" button.'
        };
      }

      submitEl.scrollIntoView({ behavior: "instant", block: "center" });
      submitEl.click();
      return { ok: true, detail: 'Clicked "Final Submit".' };
    }

    return { ok: false, error: `Unknown step: ${step}` };
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message && message.type === "PING") {
      sendResponse({ ok: true });
      return false;
    }

    if (message && message.type === "EXECUTE_STEP") {
      executeStep(message.step, message.currentNumber, message.stepDelay)
        .then((result) => sendResponse(result))
        .catch((err) => sendResponse({ ok: false, error: err.message }));
      return true;
    }

    return false;
  });
})();
