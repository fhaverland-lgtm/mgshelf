/*global angular, $, ZeroClipboard*/

/*
 * jqEditable makes an element draggable and resizable
 * requires SharedDataService
 * 
 * There is a known issue with jquery ui resizable + draggable when using containtment
 * 
 */

(function () {
    'use strict';
    
    var scshelfDirectives = angular.module('scshelfDirectives', []);

    scshelfDirectives.directive('jqEditable', function (SharedDataService) {
        return {
            restrict: 'A',
            link: function (scope, element, attrs, CustomCtrl) {
                element.draggable({
                    containment: 'parent',
                    start: function () {
                        if (element.is('[jq-editable]')) {
                            element.resizable('disable');
                        }
                    },
                    stop: function () {
                        if (element.is('[jq-editable]')) {
                            element.resizable('enable');
                        }

                        saveData(scope, SharedDataService, element);
                    }
                })
                .resizable({
                    aspectRatio: true,
                    // containment: 'parent',
                    handles: 'ne, se, sw, nw',
                    create: function () {
                        element.find('.ui-resizable-handle').addClass('ui-icon ui-icon-gripsmall-diagonal-se');
                    },
                    start: function () {
                        if (element.is('[jq-editable]')) {
                            element.draggable('disable');
                        }
                    },
                    stop: function () {
                        if (element.is('[jq-editable]')) {
                            element.draggable('enable');
                        }

                        saveData(scope, SharedDataService, element);
                    }
                });

                function saveData (scope, SharedDataService, element) {
                    var rows = SharedDataService.rows,
                        row;

                    if (scope.$index !== undefined) {
                        row = rows[scope.$index];
                        row.height = element.height();
                        row.width = element.width();
                        row.top = element.position().top;
                        row.left = element.position().left;
                        
                        scope.$parent.item = row;

                        if (scope.hasSessionStorage) {
                            // use angular.toJson to strip properties with leading $
                            sessionStorage.setItem('rows', angular.toJson(rows));
                        }
                    }
                }
            }
        };
    });
})();