// src/App.js
import React, { useEffect } from "react";
import { Survey } from "survey-react-ui";
import { Model, settings } from "survey-core";
import "survey-core/survey-core.css";
import "./index.css";
import { surveyJSON } from "./surveyData";
import markdownit from "markdown-it";
import * as surveyLib from "./survey-utils";

// ⚙️ Allow HTML question rendering
settings.allowShowEmptyTitleInDesignMode = true;
settings.lazyRowsRendering = false;
settings.allowHtmlInQuestions = true;

function App() {
  const survey = React.useMemo(() => new Model(surveyJSON), []);

  // ---------------------------
  // Pre-render setup (utilities)
  // ---------------------------
  surveyLib.setupRanking(survey, "Q1", "question1", 3);
  surveyLib.setupPartialRandomize(survey, "Random", ["2"]);
  surveyLib.setupDividerStyling(survey, ["Q1", "Q2"], "Header_Divider");
  surveyLib.FilterAnswerByAnswer(survey, "MS_Other", "MS_Other_Piping", true);
  surveyLib.FilterAnswerByAnswer(survey, "MS_Other2", "MS_Other_Piping2", false);
  surveyLib.setupFixedOrder(survey, "Rotation", ["5", "4", "3", "2", "1"]);
  surveyLib.setupAutoCodeEngineSS(survey, "Auto_Code_SS", [
    { question: "Age", range: [18, 24], code: "1" },
    { question: "Age", range: [25, 34], code: "2" },
    { question: "Age", range: [35, 44], code: "3" },
    { question: "Age", range: [45, 60], code: "4" },
  ]);
  surveyLib.enforceSequentialOpenEnd(survey, ["ReviewGrid", "ReviewGrid2"]);

  // ---------------------------
  // Jump tracking + helper
  // ---------------------------
  useEffect(() => {
    enableJumpTracking(survey);
    setupJumpOnMultipleTextAnswer(survey, "ReviewGrid", "row2", "Age");
  }, [survey]);

  // ==========================
  // Heatmap logic (useEffect)
  // ==========================
  useEffect(() => {
    // Handlers (kept as named functions so we can remove them)
    const handleAfterRenderQuestion = (sender, options) => {
      if (options.question && options.question.name === "heatmap_question") {
        attachHeatmapLogic(options.htmlElement);
      }
    };

    const handleAfterSurveyRender = () => {
      const htmlElement = document.querySelector("[data-name='heatmap_question']");
      if (htmlElement) attachHeatmapLogic(htmlElement);
    };

    function attachHeatmapLogic(htmlElement) {
      // Defensive guard
      if (!htmlElement) return;
      // use either wrapper id you put in surveyData.js
      const img = htmlElement.querySelector("#heatmap-image");
      const wrapper =
        htmlElement.querySelector("#heatmap-wrapper") ||
        htmlElement.querySelector("#heatmap-container");

      if (!img || !wrapper) {
        console.warn("Heatmap elements not found yet; will try later.");
        return;
      }

      // Ensure wrapper & image stacking so dots are behind the image
      wrapper.style.position = wrapper.style.position || "relative";
      wrapper.style.zIndex = wrapper.style.zIndex || "0";
      img.style.position = img.style.position || "relative";
      img.style.zIndex = img.style.zIndex || "2";

      // Remove previously attached listener if present
      // (we use a stable named property to avoid interfering with other code)
      if (img._heatmapListener) {
        img.removeEventListener("click", img._heatmapListener);
        img._heatmapListener = null;
      }

      const listener = (e) => {
        const rect = img.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width).toFixed(3);
        const y = ((e.clientY - rect.top) / rect.height).toFixed(3);
        const xPx = Math.round(e.clientX - rect.left);
        const yPx = Math.round(e.clientY - rect.top);

        // Read previous clicks (stored as JSON string)
        let prev = survey.getValue("heatmap_clicks");
        try {
          prev = prev ? JSON.parse(prev) : [];
        } catch {
          prev = [];
        }

        const newData = [...prev, { x, y, xPx, yPx }];
        survey.setValue("heatmap_clicks", JSON.stringify(newData));

        // Draw dot behind the image by inserting before the <img>
        const dot = document.createElement("div");
        dot.style.position = "absolute";
        dot.style.left = `${x * 100}%`;
        dot.style.top = `${y * 100}%`;
        dot.style.transform = "translate(-50%, -50%)";
        dot.style.width = "10px";
        dot.style.height = "10px";
        dot.style.borderRadius = "50%";
        dot.style.backgroundColor = "red";
        dot.style.pointerEvents = "none";
        dot.style.zIndex = "1"; // behind the image
        wrapper.insertBefore(dot, img);

        // Update visual JSON output if present
        const resultDiv = htmlElement.querySelector("#heatmap-result");
        if (resultDiv) {
          resultDiv.innerHTML = `<pre style="background:#f8f8f8;padding:10px;border-radius:8px;">${JSON.stringify(
            newData,
            null,
            2
          )}</pre>`;
        }
      };

      // store reference and attach
      img._heatmapListener = listener;
      img.addEventListener("click", listener);

      // Also re-draw existing saved clicks (if any) as dots (useful when returning to page)
      (function redrawSavedDots() {
        let saved = survey.getValue("heatmap_clicks");
        try {
          saved = saved ? JSON.parse(saved) : [];
        } catch {
          saved = [];
        }
        // remove any existing dots to avoid duplicates
        const existingDots = wrapper.querySelectorAll(".heatmap-dot-recreated");
        existingDots.forEach((d) => d.remove());

        saved.forEach((pt) => {
          const dot = document.createElement("div");
          dot.className = "heatmap-dot-recreated";
          dot.style.position = "absolute";
          dot.style.left = `${pt.x * 100}%`;
          dot.style.top = `${pt.y * 100}%`;
          dot.style.transform = "translate(-50%, -50%)";
          dot.style.width = "10px";
          dot.style.height = "10px";
          dot.style.borderRadius = "50%";
          dot.style.backgroundColor = "red";
          dot.style.pointerEvents = "none";
          dot.style.zIndex = "1";
          wrapper.insertBefore(dot, img);
        });
      })();
    }

    // Attach listeners
    survey.onAfterRenderQuestion.add(handleAfterRenderQuestion);
    survey.onAfterRenderSurvey.add(handleAfterSurveyRender);

    // Cleanup on unmount
    return () => {
      survey.onAfterRenderQuestion.remove(handleAfterRenderQuestion);
      survey.onAfterRenderSurvey.remove(handleAfterSurveyRender);

      // Remove heatmap listeners from DOM if present
      const htmlElement = document.querySelector("[data-name='heatmap_question']");
      if (htmlElement) {
        const img = htmlElement.querySelector("#heatmap-image");
        if (img && img._heatmapListener) {
          img.removeEventListener("click", img._heatmapListener);
          img._heatmapListener = null;
        }
      }
    };
  }, [survey]);
  function pickRandom(items, count) {
    const shuffled = [...items].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }


  useEffect(() => {
    // named handler so we can add/remove the same reference
    const handler = async (sender, options) => {
      try {
        if (!options.panel || options.panel.name !== "maxdiff_panel") console.log("Not a max diff panel");
        ;

        // debug: panel info
        console.log("MaxDiff: panel rendered", options.panel.index, options.panel);

        // try immediate lookup from sender (survey)
        let itemPoolQ = sender.getQuestionByName?.("item_pool") ?? null;

        // fallback: try outer survey variable if sender is not correct
        if (!itemPoolQ && typeof survey !== "undefined") {
          itemPoolQ = survey.getQuestionByName?.("item_pool") ?? null;
        }

        // sometimes choices are still not populated immediately — wait a tick then try again
        if (!itemPoolQ || (!itemPoolQ.choices || itemPoolQ.choices.length === 0)) {
          await new Promise((r) => setTimeout(r, 30)); // small delay
          itemPoolQ = sender.getQuestionByName?.("item_pool") || (typeof survey !== "undefined" ? survey.getQuestionByName?.("item_pool") : null);
        }

        let itemPoolChoices = itemPoolQ?.choices || itemPoolQ?.visibleChoices || [];
        itemPoolChoices = pickRandom(itemPoolChoices, 3);


        // locate container inside this panel reliably
        const container = options.htmlElement.querySelector(".maxdiff-container");

        if (!container) {
          console.warn("MaxDiff: container not found for panel", options.panel.index, options.htmlElement);
          return;
        }

        // if no choices, show a helpful placeholder and bail
        if (!itemPoolChoices || itemPoolChoices.length === 0) {
          container.innerHTML = `<div style="padding:16px;color:#666;">No items available to render. (item_pool empty)</div>`;
          return;
        }

        // build table html
        const table = document.createElement("table");
        table.className = "sd-table maxdiff-table";
        table.style.width = "100%";
        table.innerHTML = `
        <thead>
          <tr>
            <th style="text-align:center;padding:8px">Most Important</th>
            <th style="text-align:center;padding:8px">Attributes</th>
            <th style="text-align:center;padding:8px">Least Important</th>
          </tr>
        </thead>
        <tbody>
          ${itemPoolChoices
            .map(
              (choice) => `
            <tr>
              <td style="text-align:center;padding:8px"><input type="radio" name="best-${options.panel.index}" value="${choice.value}"></td>
              
              <td style="text-align:center;padding:8px">${choice.text ?? choice.value}</td>
              <td style="text-align:center;padding:8px"><input type="radio" name="worst-${options.panel.index}" value="${choice.value}"></td>
            </tr>`
            )
            .join("")}
        </tbody>
      `;

        // inject
        container.innerHTML = "";
        container.appendChild(table);

        // sync existing values (if survey repopulated)
        const syncValues = () => {
          const bestVal = options.panel.getValue("best");
          const worstVal = options.panel.getValue("worst");
          table.querySelectorAll(`input[name="best-${options.panel.index}"]`).forEach((el) => (el.checked = el.value === bestVal));
          table.querySelectorAll(`input[name="worst-${options.panel.index}"]`).forEach((el) => (el.checked = el.value === worstVal));
        };
        syncValues();
        options.panel.onValueChanged.add(syncValues);

        // single change listener on the table
        const onChange = (e) => {
          if (!e.target || e.target.tagName !== "INPUT") return;
          const isBest = e.target.name.startsWith("best-");
          const value = e.target.value;
          options.panel.setValue(isBest ? "best" : "worst", value);
        };
        table.addEventListener("change", onChange);

        // cleanup listener when panel removed (defensive)
        options.panel.onVisibleChanged?.add?.(() => {
          // if panel becomes invisible / removed, remove listeners
          table.removeEventListener("change", onChange);
          options.panel.onValueChanged.remove(syncValues);
        });
      } catch (err) {
        console.error("MaxDiff handler error:", err);
      }
    };

    survey.onAfterRenderPanel.add(handler);
    return () => {
      survey.onAfterRenderPanel.remove(handler);
    };
  }, [survey]);






  // ---------------------------
  // Markdown support & complete
  // ---------------------------
  const converter = markdownit({ html: true });
  survey.onTextMarkdown.add((_, options) => {
    options.html = converter.renderInline(options.text);
  });

  survey.onComplete.add((sender) => {
    console.log("Survey Results:", sender.data);
  });

  // ==========================
  // Helper functions (jump tracking)
  // ==========================
  function enableJumpTracking(surveyInstance) {
    if (!surveyInstance || !surveyInstance.onCurrentPageChanged || !surveyInstance.onNavigateToPrevPage) {
      console.warn("Survey not ready yet for jump tracking.");
      return;
    }

    let lastVisitedPages = [];

    const currentPageHandler = (sender, options) => {
      console.log(sender.data);

      const bestEl = document.querySelector('input[name="best"]:checked');
      const worstEl = document.querySelector('input[name="worst"]:checked');

      const best = bestEl ? bestEl.value : null;
      const worst = worstEl ? worstEl.value : null;

      console.log("✅ JumpTrack log -> Best:", best, "Worst:", worst);



      const prevPage = options.oldCurrentPage;
      if (prevPage && !lastVisitedPages.includes(prevPage.name)) {
        lastVisitedPages.push(prevPage.name);
      }
    };

    const navigatePrevHandler = (sender, options) => {
      if (lastVisitedPages.length > 0) {
        const lastPageName = lastVisitedPages.pop();
        const lastPage = sender.pages.find((p) => p.name === lastPageName);
        if (lastPage) {
          sender.currentPage = lastPage;
          options.cancel = true;
          console.log(`⬅️ Went back to last visited page: ${lastPageName}`);
        }
      }
    };

    surveyInstance.onCurrentPageChanged.add(currentPageHandler);
    surveyInstance.onNavigateToPrevPage.add(navigatePrevHandler);

    // Optional: return function to remove hooks (not used here)
    return () => {
      surveyInstance.onCurrentPageChanged.remove(currentPageHandler);
      surveyInstance.onNavigateToPrevPage.remove(navigatePrevHandler);
    };
  }

  function setupJumpOnMultipleTextAnswer(surveyInstance, sourceName, rowName, targetQuestionName) {
    const valueChangedHandler = (sender, options) => {
      if (options.name !== sourceName) return;
      const answer = options.value || {};
      const targetValue = answer[rowName];
      if (targetValue && targetValue.trim && targetValue.trim() !== "") {
        const targetQ = sender.getQuestionByName(targetQuestionName);
        if (!targetQ) {
          console.warn(`Question "${targetQuestionName}" not found.`);
          return;
        }
        const targetPageIndex = sender.pages.indexOf(targetQ.page);
        if (targetPageIndex >= 0) {
          sender.currentPageNo = targetPageIndex;
          console.log(
            `🚀 Jumped to "${targetQuestionName}" because "${sourceName}.${rowName}" was answered.`
          );
        }
      }
    };

    surveyInstance.onValueChanged.add(valueChangedHandler);

    return () => surveyInstance.onValueChanged.remove(valueChangedHandler);
  }

  // ---------------------------
  // Render
  // ---------------------------
  return (
    <div style={{ margin: 24 }}>
      <h2>SurveyJS Local Test</h2>
      <Survey model={survey} />
    </div>
  );
}

export default App;
