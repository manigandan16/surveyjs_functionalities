// src/surveyData.js
export const surveyJSON = {
  "pages": [
    /* ----------------------------------------------------------
     🟦 VERSION 1  (5 sets)
  ----------------------------------------------------------- */
    {
      "name": "page_maxdiff_v1",
      "title": "MaxDiff – Version 1",
      "elements": [
        {
          "type": "radiogroup",
          "name": "item_pool",
          "visible": false,
          "choices": [
            { "value": "price", "text": "Affordable price" },
            { "value": "quality", "text": "Good quality" },
            { "value": "design", "text": "Attractive design" },
            { "value": "brand", "text": "Brand reputation" },
            { "value": "ease", "text": "Ease of use" },
            { "value": "durable", "text": "Durability" }
          ]
        },
        {
          "type": "paneldynamic",
          "name": "maxdiff_panel_v1",
          "title": "MaxDiff Evaluation — Version 1",
          "panelCount": 5,
          "minPanelCount": 5,
          "maxPanelCount": 5,
          "templateElements": [
            {
              "type": "html",
              "name": "maxdiff_html",
              "html": "<div class='maxdiff-container'></div>"
            },
            { "type": "text", "name": "best", "visible": false },
            { "type": "text", "name": "worst", "visible": false }
          ]
        }
      ]
    },

    /* ----------------------------------------------------------
       🟩 VERSION 2  (5 sets)
    ----------------------------------------------------------- */
    {
      "name": "page_maxdiff_v2",
      "title": "MaxDiff – Version 2",
      "elements": [
        {
          "type": "paneldynamic",
          "name": "maxdiff_panel_v2",
          "title": "MaxDiff Evaluation — Version 2",
          "panelCount": 5,
          "minPanelCount": 5,
          "maxPanelCount": 5,
          "templateElements": [
            {
              "type": "html",
              "name": "maxdiff_html",
              "html": "<div class='maxdiff-container'></div>"
            },
            { "type": "text", "name": "best", "visible": false },
            { "type": "text", "name": "worst", "visible": false }
          ]
        }
      ]
    },

    /* ----------------------------------------------------------
       🟥 VERSION 3  (5 sets)
    ----------------------------------------------------------- */
    {
      "name": "page_maxdiff_v3",
      "title": "MaxDiff – Version 3",
      "elements": [
        {
          "type": "paneldynamic",
          "name": "maxdiff_panel_v3",
          "title": "MaxDiff Evaluation — Version 3",
          "panelCount": 5,
          "minPanelCount": 5,
          "maxPanelCount": 5,
          "templateElements": [
            {
              "type": "html",
              "name": "maxdiff_html",
              "html": "<div class='maxdiff-container'></div>"
            },
            { "type": "text", "name": "best", "visible": false },
            { "type": "text", "name": "worst", "visible": false }
          ]
        }
      ]
    },
    {
      "name": "page_heatmap",
      "elements": [
        {
          "type": "html",
          name: "heatmap_question",
          html: `
    <div id="heatmap-result"></div>
    <div id="heatmap-wrapper" style="position: relative; display: inline-block; user-select: none;">
      <img id="heatmap-image"
           src="https://photographylife.com/wp-content/uploads/2023/05/Nikon-Z8-Official-Samples-00002.jpg"
           draggable="false"
           style="
             width: 100%;
             max-width: 600px;
             border: 2px solid #ccc;
             border-radius: 8px;
             cursor: pointer;
             user-select: none;
             pointer-events: auto;
           ">
    </div>
    <p><i>Click anywhere on the image to mark your attention point.</i></p>
  `
        },
        {
          "type": "text",
          "name": "heatmap_clicks",
          "visible": true
        }
      ]
    },
    {
      "name": "page_matrix",
      "elements": [
        {
          "type": "matrix",
          "name": "vacation-factors",
          "title": "<span style='color: #2c3e50;'>Please indicate the <span style='color: #007BFF;'>importance</span> of the following factors in choosing a vacation destination.</span>",
          "columns": [
            { "value": 1, "text": "<span style='color: #007BFF;'>Not<br>important</span><br>1" },
            { "value": 2, "text": "<br><br>2" },
            { "value": 3, "text": "<br><br>3" },
            { "value": 4, "text": "<br><br>4" },
            { "value": 5, "text": "<span style='color: #007BFF;'>Very<br>important</span><br>5" }
          ],
          "rows": [
            { "value": "culture", "text": "<span style='color: #8e44ad;'>Cultural activities</span>" },
            { "value": "cuisine", "text": "<span style='color: #8e44ad;'>Local cuisine</span>" },
            { "value": "outdoor", "text": "<span style='color: #8e44ad;'>Outdoor activities</span>" },
            { "value": "safety", "text": "<span style='color: #8e44ad;'>Safety</span>" },
            { "value": "accessibility", "text": "<span style='color: #8e44ad;'>Accessibility</span>" },
            { "value": "beaches", "text": "<span style='color: #8e44ad;'>Beach water quality</span>" },
            { "value": "weather", "text": "<span style='color: #8e44ad;'>Weather</span>" }
          ]
        }
      ]
    },
    {
      "name": "page_review1",
      "elements": [
        {
          "type": "multipletext",
          "name": "ReviewGrid",
          "isRequired": true,
          "title": "ReviewGrid. Please provide reviews in order",
          "items": [{ "name": "1" }, { "name": "2" }, { "name": "3" }, { "name": "4" }]
        }
      ]
    },
    {
      "name": "page_review2",
      "elements": [
        {
          "type": "multipletext",
          "name": "ReviewGrid2",
          "isRequired": true,
          "title": "Please provide reviews in order",
          "items": [{ "name": "1" }, { "name": "2" }, { "name": "3" }, { "name": "4" }]
        }
      ]
    },
    {
      "name": "page_brands",
      "elements": [
        {
          "type": "checkbox",
          "name": "Q1_brands",
          "title": "Which brands do you use?",
          "choices": [
            { "value": "1", "text": "<span style='color: #007BFF;'>One</span> Brand" },
            { "value": "2", "text": "<span style='color: #007BFF;'>Two</span> Brand" },
            { "value": "3", "text": "<span style='color: #007BFF;'>Three</span> Brand" },
            { "value": "4", "text": "Four", "showCommentArea": true, "isCommentRequired": true },
            { "value": "5", "text": "Five", "showCommentArea": true, "isCommentRequired": true }
          ]
        }
      ]
    },
    {
      "name": "page_random",
      "elements": [
        {
          "type": "checkbox",
          "name": "Random",
          "title": "Randomize the response (Working)",
          "choices": [
            { "value": "1", "text": "Item 1" },
            { "value": "2", "text": "Item 2" },
            { "value": "3", "text": "Item 3" },
            { "value": "4", "text": "Item 4" },
            { "value": "5", "text": "Item 5" }
          ]
        }
      ]
    },
    {
      "name": "page_rotation",
      "elements": [
        {
          "type": "checkbox",
          "name": "Rotation",
          "title": "Answer options rotation",
          "choices": [
            { "value": "1", "text": "Item 1" },
            { "value": "2", "text": "Item 2" },
            { "value": "3", "text": "Item 3" },
            { "value": "4", "text": "Item 4" },
            { "value": "5", "text": "Item 5" }
          ]
        }
      ]
    },
    {
      "name": "page_age",
      "elements": [
        { "type": "text", "name": "Age", "title": "Enter Age", "inputType": "number", "isRequired": true }
      ]
    },
    {
      "name": "page_auto_code",
      "elements": [
        {
          "type": "radiogroup",
          "name": "Auto_Code_SS",
          "title": "Age Code",
          "isRequired": true,
          "readOnly": true,
          "choices": [
            { "value": "1", "text": "A1" },
            { "value": "2", "text": "A2" },
            { "value": "3", "text": "A3" },
            { "value": "4", "text": "A4" }
          ]
        }
      ]
    }
  ],
  "widthMode": "responsive",
  "headerView": "advanced"
};
