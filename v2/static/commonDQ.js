/*global Survey:true, $:false */

/*
 * This is a shared script for all DQs that require disabling continue button
 * For this to work, div#question_(label) should have class of .sq-DQ
 */

Survey.question.commonDQ = {
    completed: function(qLabel) {
        "use strict";
        var $qContainer = $("#question_" + qLabel);
        $qContainer.addClass("DQCompleted");
        Survey.question.commonDQ.enableSubmitButton();
    },
    notCompleted: function(qLabel) {
        "use strict";
        var $qContainer = $("#question_" + qLabel);
        $qContainer.removeClass("DQCompleted");
        Survey.question.commonDQ.disableSubmitButton();
    },
    hideSubmitButton: function() {
        "use strict";
        var $submitButton = $("#btn_finish, #btn_continue");
        $submitButton.css("display", "none");
    },
    showSubmitButton: function() {
        "use strict";
        var $submitButton = $("#btn_finish, #btn_continue");
        $submitButton.css("display", "");
    },
    disableSubmitButton: function() {
        "use strict";
        var $submitButton = $("#btn_finish, #btn_continue");
        $submitButton.prop("disabled", true);
    },
    enableSubmitButton: function() {
        "use strict";
        var $submitButton = $("#btn_finish, #btn_continue");
        var $allAlternativeQuestions = $(".sq-DQ");
        var $doneAlternativeQuestions = $(".DQCompleted");
     
        if ($allAlternativeQuestions.length === $doneAlternativeQuestions.length) {
            $submitButton.prop("disabled", false);
        }
    },
    submitSurveyPage: function() {
        "use strict";
        var $submitButton = $("#btn_finish, #btn_continue");
        $submitButton.click();
    }
};
