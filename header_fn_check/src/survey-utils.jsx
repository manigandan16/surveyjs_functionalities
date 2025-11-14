// survey-utils.jsx

/* --------------------------------------------------------
   STYLE DIVIDERS
-------------------------------------------------------- */
export function setupDividerStyling(survey, dividerQuestions = [], prefix = "Header_Divider") {
    survey.onAfterRenderQuestion.add((sender, options) => {
        if (!dividerQuestions.includes(options.question.name) || !options.htmlElement) return;

        const el = options.htmlElement;
        const items = el.querySelectorAll(".sd-item");

        items.forEach((item) => {
            const input = item.querySelector("input[type='radio'], input[type='checkbox']");
            const label = item.querySelector(".sv-string-viewer");
            const circle = item.querySelector(".sd-item__decorator");

            if (input && input.value.startsWith(prefix)) {
                if (circle) circle.style.display = "none";
                if (label) label.style.fontWeight = "bold";
                input.style.display = "none";
                item.style.pointerEvents = "none";
                item.style.background = "transparent";
            }
        });
    });
}


/* --------------------------------------------------------
   RANKING BASED ON MULTISELECT
-------------------------------------------------------- */
export function setupRanking(survey, checkboxName, matrixName, maxRanks = 3) {
    function updateMatrix() {
        const checkboxQ = survey.getQuestionByName(checkboxName);
        const matrixQ = survey.getQuestionByName(matrixName);
        if (!checkboxQ || !matrixQ) return;

        // ✅ Always normalize selected values
        const selected = (checkboxQ.value || []).map(sel =>
            typeof sel === "object" ? sel.value : sel
        );

        // ✅ Build rows with correct labels
        // ✅ Build rows with correct labels (use comment if available)
        matrixQ.rows = (checkboxQ.value || []).map(sel => {
            let value, label;

            if (typeof sel === "object") {
                // { value: "X", comment: "custom label" }
                value = sel.value;
                label = sel.comment && sel.comment.trim() !== ""
                    ? sel.comment.trim()
                    : (checkboxQ.choices.find(c => c.value === sel.value)?.text || sel.value);
            } else {
                // simple value case
                value = sel;
                label = checkboxQ.choices.find(c => c.value === sel)?.text || sel;
            }

            return { value, text: label };
        });


        // ✅ Create Rank columns correctly
        // ✅ Create Rank columns correctly
        const rankCount = Math.min(selected.length, maxRanks);
        matrixQ.columns = Array.from({ length: rankCount }, (_, i) => ({
            value: `Rank${i + 1}`,
            text: `Rank ${i + 1}`
        }));

        // ✅ Clean previous invalid answers
        const validRows = new Set(matrixQ.rows.map(r => r.value));
        const validCols = new Set(matrixQ.columns.map(c => c.value));



        const cleaned = {};

        for (const row in (matrixQ.value || {})) {
            if (validRows.has(row) && validCols.has(matrixQ.value[row])) {
                cleaned[row] = matrixQ.value[row];
            }
        }

        matrixQ.value = cleaned;
    }

    survey.onValueChanged.add((sender, opt) => {
        if (opt.name === checkboxName) updateMatrix();
    });

    survey.onAfterRenderSurvey.add(() => updateMatrix());

    survey.onValidateQuestion.add((sender, options) => {
        if (options.question.name !== matrixName) return;

        const cols = options.question.columns || [];
        const val = options.question.value || {};

        if (cols.length === 0) return;

        const assigned = Object.values(val).filter(Boolean);
        const distinct = new Set(assigned);

        if (assigned.length !== cols.length || distinct.size !== cols.length) {
            options.error = `Please assign ${cols.length} unique ranks (Rank1 to Rank${cols.length}).`;
        }
    });
}





/* --------------------------------------------------------
   PARTIAL RANDOMIZE WITH FIXED VALUES
-------------------------------------------------------- */
function shuffleUntilDifferent(list, original) {
    let shuffled = [...list];
    let same = true;

    while (same && shuffled.length > 1) {
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        same = shuffled.every((item, index) => item.value === original[index].value);
    }

    return shuffled;
}

export function setupPartialRandomize(survey, questionName, fixedValues = []) {
    survey.onAfterRenderQuestion.add((sender, options) => {
        const q = options.question;
        if (q.name !== questionName || q.__alreadyShuffled) return;
        q.__alreadyShuffled = true;

        const choices = [...q.choices];

        const fixedPositions = choices
            .map((c, i) => ({ index: i, value: c.value }))
            .filter(x => fixedValues.includes(x.value));

        let shuffleList = choices.filter(c => !fixedValues.includes(c.value));
        const originalShuffle = [...shuffleList];
        shuffleList = shuffleUntilDifferent(shuffleList, originalShuffle);

        let finalList = [...choices];
        let idx = 0;
        for (let i = 0; i < finalList.length; i++) {
            if (fixedPositions.some(f => f.index === i)) continue;
            finalList[i] = shuffleList[idx++];
        }
        q.choices = finalList;
    });
}


/* --------------------------------------------------------
   FIXED ORDER
-------------------------------------------------------- */
export function setupFixedOrder(survey, questionName, orderArray = []) {
    survey.onAfterRenderQuestion.add((sender, options) => {
        const q = options.question;
        if (q.name !== questionName) return;
        q.choices = orderArray
            .map(v => q.choices.find(c => c.value === v))
            .filter(Boolean);
    });
}


/* --------------------------------------------------------
   MULTISELECT → PIPING
-------------------------------------------------------- */
export function FilterAnswerByAnswer(survey, sourceName, targetName, inShow = true) {
    survey.onValueChanged.add((sender, options) => {
        if (options.name !== sourceName) return;

        const sourceQ = survey.getQuestionByName(sourceName);
        const targetQ = survey.getQuestionByName(targetName);
        if (!sourceQ || !targetQ) return;

        // Normalize selected values into an array
        let selected = sourceQ.value || [];
        if (!Array.isArray(selected)) selected = [selected]; // Handle single-select
        const selectedValues = selected.map(sel => sel.value ?? sel);

        const sourceChoices = sourceQ.choices;
        let resultChoices;

        if (inShow) {
            // ✅ Show only selected options
            resultChoices = selected.map(sel => {
                const match = sourceChoices.find(c => c.value === (sel.value ?? sel));
                return {
                    value: sel.value ?? sel,
                    text: (sel.comment || match?.text || sel.value || sel) ?? sel
                };
            });
        } else {
            // 🚫 Show only unselected options
            resultChoices = sourceChoices
                .filter(c => !selectedValues.includes(c.value))
                .map(c => ({
                    value: c.value,
                    text: c.text
                }));
        }

        // 🔤 Sort alphabetically
        resultChoices.sort((a, b) => ("" + a.value).localeCompare(b.value));

        // ✅ Update target choices
        targetQ.choices = resultChoices;
    });
}



export function setupAutoCodeEngineSS(survey, targetQuestionName, rules) {

    function checkRule(rule, val) {
        if (val == null) return false;

        // ✅ Always convert value to string for non-numeric checks
        const strVal = String(val).trim();

        // ✅ Convert to number safely for range checks (Age)
        const numVal = Number(val);

        // Range condition: Age or any numeric range
        if (rule.range && Array.isArray(rule.range)) {
            const [min, max] = rule.range;
            return numVal >= min && numVal <= max;
        }

        // Exact list match (values)
        if (rule.values && Array.isArray(rule.values)) {
            return rule.values.map(String).includes(strVal);
        }

        // Starts with (Postcode prefixes)
        if (rule.startsWith) {
            return strVal.startsWith(rule.startsWith);
        }

        // Contains
        if (rule.contains) {
            return strVal.includes(rule.contains);
        }

        return false;
    }


    function applyAutoCode() {
        const targetQ = survey.getQuestionByName(targetQuestionName);
        if (!targetQ) return;

        let finalCodes = [];

        for (let rule of rules) {
            const q = survey.getQuestionByName(rule.question);
            if (!q) continue;

            if (checkRule(rule, q.value)) {
                finalCodes.push(rule.code);
            }
        }

        // If multiple matched → join with "-"
        targetQ.value = finalCodes.length ? finalCodes.join("-") : null;
    }

    survey.onValueChanged.add(applyAutoCode);
    applyAutoCode();
}

export function enforceSequentialOpenEnd(survey, questionNames = []) {
    survey.onValidateQuestion.add((sender, options) => {
        const q = options.question;
        if (!questionNames.includes(q.name)) return;

        const answers = options.value || {};
        const items = q.items; // multipletext rows in correct order
        const arr = items.map(i => answers[i.name]); // keeps row order

        let firstEmptyFound = false;

        for (let i = 0; i < arr.length; i++) {

            const val = arr[i] ? arr[i].trim() : "";

            if (val === "") {
                firstEmptyFound = true;
            } else if (firstEmptyFound) {
                // User typed below a blank row → error
                options.error = "Please fill responses in sequence. Do not skip a row.";
                return;
            }
        }
    });
}

// survey-utils.js


// Your existing jumpToQuestion function stays same
export function jumpToQuestion(survey, questionName) {
    const q = survey.getQuestionByName(questionName);
    if (!q) {
        console.warn(`Question "${questionName}" not found.`);
        return;
    }

    const pageIndex = survey.pages.indexOf(q.page);
    if (pageIndex >= 0) {
        survey.currentPageNo = pageIndex;
        console.log(`✅ Jumped to "${questionName}" on page ${pageIndex + 1}`);
    }
}


export function enableJumpTracking(survey) {
    let lastVisitedPages = [];

    // Ensure listeners attach only after survey fully renders
    survey.onAfterRenderSurvey.add((sender) => {
        // Track visited pages
        sender.onCurrentPageChanged.add((sender, options) => {
            const prevPage = options.oldCurrentPage;
            if (prevPage && !lastVisitedPages.includes(prevPage.name)) {
                lastVisitedPages.push(prevPage.name);
            }
        });

        // Intercept "Previous" button
        sender.onNavigateToPrevPage.add((sender, options) => {
            if (lastVisitedPages.length > 0) {
                const lastPageName = lastVisitedPages.pop();
                const lastPage = sender.pages.find(p => p.name === lastPageName);
                if (lastPage) {
                    sender.currentPage = lastPage;
                    options.cancel = true; // stop default navigation
                    console.log(`⬅️ Went back to last visited page: ${lastPageName}`);
                }
            }
        });
    });
}
