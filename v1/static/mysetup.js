/*global jQuery, assert*/

(function ($) {
    "use strict";
    
    $._expandAttrNamespace = function (qn, re) {
        var self = this;
        /*!
        * expand "qn:" from all attrs and all attrs of child objects
        * this may be dangerous; TODO: find out whether or not to do this
        */
        
        if ($.type(qn) !== 'object' && !$.isArray(qn)) {
            return;
        }
        
        //var iqRegex = /^hottext:/;
        var iqRegex = new RegExp("^"+re+":");
        $.each(qn, function (k, v) {
            if (typeof(qn) === "object" && !($.isArray(qn)) && iqRegex.test(k)) {
                var newKey = k.replace(iqRegex, "");
                assert(newKey !== "", "invalid name for attribute: " + k);
                delete qn[k];
                k = newKey;
                try {
                    qn[re][k] = v;
                } catch(e) {
                    qn[re] = {};
                    qn[re][k] = v;
                }
            }
            if ((typeof(v) === "object") && (v !== null)) {
                qn[k] = self._expandAttrNamespace(v, re);
            }
        });
        return qn;
    };

    $._removeAttrNamespace = function (qn, re) {
        var self = this;
        /*!
        * remove "qn:" from all attrs and all attrs of child objects
        * this may be dangerous; TODO: find out whether or not to do this
        */
        
        if ($.type(qn) !== 'object' && !$.isArray(qn)) {
            return;
        }
        
        //var iqRegex = /^hottext:/;
        var iqRegex = new RegExp("^"+re+":");
        $.each(qn, function (k, v) {
            if (typeof(qn) === "object" && !($.isArray(qn)) && iqRegex.test(k)) {
                var newKey = k.replace(iqRegex, "");
                assert(newKey !== "", "invalid name for attribute: " + k);
                assert(qn[newKey] === undefined, "duplicate name for attribute: " + k);
                delete qn[k];
                k = newKey;
                qn[k] = v;
            }
            if (typeof(v) === "object") {
                qn[k] = self._removeAttrNamespace(v, re);
            }
        });
        return qn;
    };
    
    /* Adding prototype for string formatting to String class */
    String.prototype.format = function() {
        var args = arguments;
        return this.replace(/{(\d+)}/g, function(match, number) { 
            return typeof args[number] !== "undefined" ? args[number] : match;
        });
    };
    
    /* Disable text selection */
    $.fn.disableSelection = function () {
        this.bind("contextmenu", function (event) {
           return false; 
        });
        return this.each(function() {
            $(this).attr("unselectable", "on")
                .css({
                    "-moz-user-select": "none",
                    "-webkit-user-select": "none",
                    "user-select": "none",
                    "-ms-user-select": "none"
                })
                .each(function() {
                    this.onselectstart = function() { return false; };
                    
                    /* Added to disable text selection on Opera. Not fully tested yet. */
                    this.onmousedown = function() { return false; };
                });
        });
    };
}) (jQuery);