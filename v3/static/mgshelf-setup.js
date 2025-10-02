/*global $, Survey*/

(function () {
  "use strict";

  var DEBUG = false;

  var CONFIG = {
    commonDQClassname: "sq-DQ",
    questionClassname: "sq-mgshelf",
    answersClassname: "answers"
  };

  var Shelf = function (options, debug) {
    this.q_label = options.label;
    this.config = $.extend({}, CONFIG);
    this.options = $._expandAttrNamespace(options, 'mgshelf');
    this.DEBUG = debug || DEBUG;
  };

  Shelf.prototype.setup = function () {
    var self = this,
      config = self.config,
      options = self.options;

    if (!self.q_label || $.type(options) !== "object" || $.isEmptyObject(options)) {
      return;
    }

    config.questionId = "#question_" + self.q_label;
    config.$question = $(config.questionId).addClass(config.questionClassname).addClass(config.commonDQClassname).attr({
      "data-ng-controller": "QuestionCtrl"
    });
    config.$answers = config.$question.find("." + config.answersClassname).hide().attr({
      "data-ng-show": "debug"
    });
    config.$inputs = {};
    config.questionIdHidden = "#question_" + self.q_label + "_DQ_hidden";
    config.$questionHidden = $(config.questionIdHidden).hide().attr({
      "data-ng-controller": "TotaltimeCtrl",
      "data-ng-show": "debug"
    })
    .appendTo(config.$question);
    config.$questionHidden.find("input[name^='ans']").attr({
      "data-ng-model": "overallTime.total"
    });

    config.$inputs.quantity = config.$answers.find("input[name^='ans" + options.uid + ".0.']");
    $.each(config.$inputs.quantity, function (inputIndex, input) {
      $(input).attr({
        "data-ng-model": "rows[" + inputIndex + "].quantity",
        "data-ng-change": "changeToNumber(rows[" + inputIndex + "])"
      });
    });

    config.$inputs.order = config.$answers.find("input[name^='ans" + options.uid + ".1.']");
    $.each(config.$inputs.order, function (inputIndex, input) {
      $(input).attr({
        "data-ng-model": "rows[" + inputIndex + "].order"
      });
    });

    config.$inputs.time = config.$answers.find("input[name^='ans" + options.uid + ".2.']");
    $.each(config.$inputs.time, function (inputIndex, input) {
      $(input).attr({
        "data-ng-model": "rows[" + inputIndex + "].timeTotal"
      });
    });

    config.$noanswers = config.$answers.find("input[type='checkbox'][name^='_v2_na_" + self.q_label + "']")
      .parent().append('<div>{{ noanswers }} </div>');
    $.each(config.$noanswers, function (noanswerIndex, noanswer) {
      $(noanswer).attr({
        "data-ng-model": "noanswers[" + noanswerIndex + "].selected",
        "data-ng-change": "noanswerChanged(noanswers[" + noanswerIndex + "])"
      });
    });
  };

  Survey.question.mgshelf = {
    setup: function (options) {
      var debug = Survey.question.mgshelf.debug;
      var shelf = new Shelf(options, debug);

      if (arguments.length > 2 && arguments[2] === "test") {
        // make this public for unit testing
        return shelf;
      } else {
        shelf.setup();
      }
    }
  };
})();
