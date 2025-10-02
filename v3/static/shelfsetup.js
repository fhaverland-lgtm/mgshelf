'use strict';

angular.module('mgshelfApp', [
  'ngRoute',
  'jqEditable'
])
  .config(function ($routeProvider, $locationProvider) {
    $routeProvider
      .when('/', {
        templateUrl: 'shelfsetup-main.html'
      })
      .when('/start', {
        templateUrl: 'shelfsetup-start.html'
      })
      .when('/setup', {
        templateUrl: 'shelfsetup-setup.html',
        controller: 'SetupCtrl'
      })
      .when('/import', {
        templateUrl: 'shelfsetup-import.html',
        controller: 'ImportCtrl'
      })
      .when('/detail', {
        templateUrl: 'shelfsetup-detail.html',
        controller: 'DetailCtrl'
      })
      .when('/result', {
        templateUrl: 'shelfsetup-result.html',
        controller: 'ResultCtrl'
      })
      .otherwise({
        redirectTo: '/'
      });

    $locationProvider.hashPrefix('!');
  })
  .value('moduleName', 'mgshelfApp');

angular.module('mgshelfApp')
  .directive('drawRectangle', function () {
    return {
      restrict: 'EA',
      replace: false,
      transclude: true,
      template: '<div class="find-coord">' +
                  '<img class="find-coord-image" ng-src="{{ imageSrc }}"/>' +
                  '<div class="find-coord-overlay" ng-transclude></div>' +
                '</div>',
      scope: {
        imageSrc: '@',
        imageOffset: '=',
        rows: '=coords',
        onCreate: '='
      },
      link: function (scope, element) {
        var mousedown = false,
            img, el, btn, touch, mx, my, row, helper, helperRow;

        scope.getImageOffset = (function () {
          img = new Image();
          img.onload = function () {
            if (scope.imageOffset) {
              scope.$apply(function () {
                scope.imageOffset.nWidth = img.width;
                scope.imageOffset.nHeight = img.height;
                scope.imageOffset.width = element.find('img')[0].offsetWidth;
                scope.imageOffset.height = element.find('img')[0].offsetHeight;
              });
            }
          };
          img.src = scope.imageSrc;
        })();

        element.attr('unselectable', 'on')
        .css({
          '-webkit-user-select': 'none',
          '-moz-user-select': 'none',
          '-ms-user-select': 'none',
          'user-select': 'none'
        });
        /*
        .on('contextmenu', function (evt) {
          evt.preventDefault();
        })
        .on('selectstart', function (evt) {
          evt.preventDefault();
        });
        // */
        angular.element(element[0].querySelector('.find-coord')).on('mousedown touchstart', function (evt) {
          evt.preventDefault();

          // evt.button in IE8 and other modern browsers are different
          // IE8 only knows evt.button for mousedown
          btn = evt.which || evt.button;

          // if (btn === 1) {
          if (evt.type === 'mousedown' && btn === 1 || evt.type === 'touchstart') {
            if (!angular.element(evt.target).hasClass('find-coord-overlay')) { return; }

            mousedown = true;

            el = angular.extend(scope.getOffset(this), {
              width: this.offsetWidth,
              height: this.offsetHeight
            });

            if (evt.type === 'touchstart') {
              // only care for the first touch event
              touch = scope.getFirstTouchEvent(evt);

              mx = (!isNaN(touch.pageX)) ? (touch.pageX - el.left) : 0;
              my = (!isNaN(touch.pageY)) ? (touch.pageY - el.top) : 0;
            } else {
              // MouseEvent
              mx = (!isNaN(evt.pageX)) ? (evt.pageX - el.left) : evt.x;
              my = (!isNaN(evt.pageY)) ? (evt.pageY - el.top) : evt.y;
            }

            row = { x1: mx, y1: my };

            helper = angular.element('<div class="find-coord-helper"></div>').css({
              left: row.x1 + 'px',
              top: row.y1 + 'px'
            });
            // angular.element(this.querySelector('.find-coord')).append(helper);
            angular.element(this).append(helper);
          }
        })
        .on('mousemove touchmove', function (evt) {

          // evt.button in IE8 and other modern browsers are different
          // IE8 only knows evt.button for mousedown
          btn = evt.which || evt.button;

          // if (btn === 1 && mousedown) {
          if (evt.type === 'mousemove' && btn === 1 && mousedown || evt.type === 'touchmove' && mousedown) {

            if (evt.type === 'touchmove') {
              // only care for the first touch event
              touch = scope.getFirstTouchEvent(evt);

              mx = (!isNaN(touch.pageX)) ? (touch.pageX - el.left) : 0;
              my = (!isNaN(touch.pageY)) ? (touch.pageY - el.top) : 0;
            } else {
              mx = (!isNaN(evt.pageX)) ? (evt.pageX - el.left) : evt.x;
              my = (!isNaN(evt.pageY)) ? (evt.pageY - el.top) : evt.y;
            }

            helperRow = scope.getNormalizedCoord(row.x1, row.y1, mx, my);

            angular.element(this.querySelectorAll('.find-coord-helper')).css(scope.getSpotStyle(helperRow));
          }
        })
        .on('mouseup touchend', function (evt) {
          // evt.preventDefault();

          // evt.button in IE8 and other modern browsers are different
          // IE8 only knows evt.button for mousedown
          btn = evt.which || evt.button;

          // if (btn === 1 && mousedown) {
          if (evt.type === 'mouseup' && btn === 1 && mousedown || evt.type === 'touchend' && mousedown) {
            mousedown = false;

            // remove helper
            angular.element(this.querySelectorAll('.find-coord-helper')).remove();

            if (evt.type === 'touchend') {
              // only care for the first touch event
              touch = scope.getFirstTouchEvent(evt);

              mx = (!isNaN(touch.pageX)) ? (touch.pageX - el.left) : 0;
              my = (!isNaN(touch.pageY)) ? (touch.pageY - el.top) : 0;
            } else {
              // MouseEvent
              mx = (!isNaN(evt.pageX)) ? (evt.pageX - el.left) : evt.x;
              my = (!isNaN(evt.pageY)) ? (evt.pageY - el.top) : evt.y;
            }

            // ignore if width/height is 0
            if (mx === row.x1 || my === row.y1) { return; }

            row = scope.getNormalizedCoord(row.x1, row.y1, mx, my);

            scope.onCreateCallback();
          }
        });

        angular.element(document.querySelector('body')).on('mouseup touchend', function (evt) {
          var target = angular.element(evt.target),
              helper;

          mousedown = false;

          if (target.prop('tagName').toLowerCase() === 'img' && target.hasClass('find-coord-image') ||
              target.prop('tagName').toLowerCase() === 'div' && target.hasClass('find-coord-helper') ||
              target.prop('tagName').toLowerCase() === 'div' && target.hasClass('find-coord-spot')) {

          } else {
            helper = element[0].querySelector('.find-coord-helper');

            if (helper) {
              row = {
                x1: helper.offsetLeft,
                y1: helper.offsetTop,
                x2: helper.offsetLeft + helper.offsetWidth,
                y2: helper.offsetTop + helper.offsetHeight
              };

              angular.element(element[0].querySelectorAll('.find-coord-helper')).remove();

              scope.onCreateCallback();
            }
          }
        });

        scope.onCreateCallback = function () {
          scope.$apply(function () {
            scope.rows.push(row);
            if (typeof scope.onCreate === 'function') {
              scope.onCreate();
            }
          });
        };

        scope.getFirstTouchEvent = function (evt) {
          var touch;
          try {
            touch = evt.originalEvent.changedTouches[0];
          } catch (e) {
            touch = evt.changedTouches[0];
          }
          return touch;
        };

        scope.getSpotStyle = function (row) {
          return {
            left: row.x1 + 'px',
            top: row.y1 + 'px',
            width: (row.x2 - row.x1) + 'px',
            height: (row.y2 - row.y1) + 'px'
          };
        };

        scope.getOffset = function (el) {
          var offsetLeft = 0,
            offsetTop = 0;

          while (el) {
            if (!isNaN(el.offsetLeft)) {
              offsetLeft += el.offsetLeft;
              offsetTop += el.offsetTop;
            }
            el = el.offsetParent;
          }

          return {
            left: offsetLeft,
            top: offsetTop
          };
        };

        scope.getNormalizedCoord = function (x1, y1, x2, y2) {
          var coord;

          if (x2 >= x1) {
            if (y2 >= y1) {
              coord = { x1: x1, y1: y1, x2: x2, y2: y2 };
            } else {
              coord = { x1: x1, y1: y2, x2: x2, y2: y1 };
            }
          } else {
            if (y2 >= y1) {
              coord = { x1: x2, y1: y1, x2: x1, y2: y2 };
            } else {
              coord = { x1: x2, y1: y2, x2: x1, y2: y1 };
            }
          }
          return coord;
        };
      }
    };
  });

angular.module('mgshelfApp')
  .directive('dialog', function () {
    return {
      restrict: 'AC',
      scope: {
        ngShow: '='
      },
      link: function (scope, element) {
        var el = element[0],
            width, height;

        scope.getOffset = function () {
          var winW, winH;
          if (document.body && document.body.offsetWidth) {
            winW = document.body.offsetWidth;
            winH = document.body.offsetHeight;
          }
          if (document.compatMode === 'CSS1Compat' &&
              document.documentElement &&
              document.documentElement.offsetWidth ) {
            winW = document.documentElement.offsetWidth;
            winH = document.documentElement.offsetHeight;
          }
          if (window.innerWidth && window.innerHeight) {
            winW = window.innerWidth;
            winH = window.innerHeight;
          }
          return { width: winW, height: winH };
        };

        width = scope.getOffset().width;
        height = scope.getOffset().height;

        scope.$watch('ngShow', function () {
          if (scope.ngShow) {
            el.style.left = ((width - el.offsetWidth) / 2) + 'px';
            el.style.bottom = '';
            if (height < (el.offsetHeight + Math.abs(el.offsetTop))) {
              el.style.bottom = '5%';
            }
          }
        });
      }
    };
  });

/*
 * jqEditable makes an element draggable and resizable
 *
 * There is a known issue with jquery ui resizable + draggable when using containtment
 *
 */

angular.module('jqEditable', [])
  .directive('jqEditable', function () {
    return {
      restrict: 'A',
      scope: {
        rows: '=array',
        rowIndex: '=arrayIndex'
      },
      link: function (scope, element) {
        // if jquery does not exist, fail silently
        if (!window.jQuery) { return; }

        element.draggable({
          containment: 'parent',
          start: function () {
            if (element.is('[jq-editable]')) {
              // element.resizable('disable');
            }
          },
          stop: function () {
            if (element.is('[jq-editable]')) {
              element.resizable('enable');
            }

            scope.saveData();
          }
        })
        .resizable({
          // aspectRatio: true,
          // containment: 'parent',
          handles: 'ne, se, sw, nw',
          create: function () {
            element.find('.ui-resizable-handle').addClass('ui-icon ui-icon-gripsmall-diagonal-se');
          },
          start: function () {
            if (element.is('[jq-editable]')) {
              // element.draggable('disable');
            }
          },
          stop: function () {
            if (element.is('[jq-editable]')) {
              element.draggable('enable');
            }

            scope.saveData();
          }
        });

        scope.saveData = function () {
          var row;

          if (!isNaN(scope.rowIndex)) {
            row = scope.rows[scope.rowIndex];
            row.x1 = element.position().left;
            row.y1 = element.position().top;
            row.x2 = row.x1 + element.width();
            row.y2 = row.y1 + element.height();

            row.isEdited = true;
          }
        };
      }
    };
  });

angular.module('mgshelfApp')
  .service('sessionStorageService', function () {
    var sessionStorage = window.sessionStorage,
        sessionData = {},
        isEnabled;

    this.isEnabled = function () {
      try {
        sessionStorage.setItem('storagetest', 'storagetest');
        sessionStorage.removeItem('storagetest');
        return true;
      } catch (e) {
        return false;
      }
    };

    isEnabled = this.isEnabled();

    // ns is the namespace being used to store the session data
    this.getData = function (ns) {
      if (isEnabled) {
        sessionData = angular.fromJson(sessionStorage.getItem(ns)) || {};
      }
      return sessionData;
    };

    this.setData = function (ns, k, v) {
      if (isEnabled) {
        sessionData = this.getData(ns);
        sessionData[k] = v;

        sessionStorage.setItem(ns, angular.toJson(sessionData));
      }
      return sessionData;
    };

    this.removeData = function (ns, k) {
      if (isEnabled) {
        sessionData = this.getData(ns);
        delete sessionData[k];

        sessionStorage.setItem(ns, angular.toJson(sessionData));
      }
      return sessionData;
    };

    this.clearSession = function () {
      return sessionStorage.clear();
    };
  });

angular.module('mgshelfApp')
  .service('converterService', function (moduleName, sessionStorageService) {
    var sessionData = sessionStorageService.getData(moduleName);

    this.question = sessionData.question || {};
    this.attrs = sessionData.attrs || {};
    this.translatable = sessionData.translatable || {};
    this.imageOffset = sessionData.imageOffset || {};
    this.rows = sessionData.rows || [];

    this.saveSession = function (k, v) {
      return sessionStorageService.setData(moduleName, k, v);
    };

    this.deleteSession = function (k) {
      return sessionStorageService.removeData(moduleName, k);
    };

    this.clearSession = function () {
      this.rows.splice(0,this.rows.length);
      return sessionStorageService.clearSession();
    };
  });

angular.module('mgshelfApp')
  .controller('NavbarCtrl', function ($scope, $window) {
    var path = $window.location.pathname;
    path = path.slice(0, path.lastIndexOf('/'));

    $scope.demoUrl = (path ? path : '/') + '?debug=respview';
    $scope.reportUrl = (path ? path : '/').replace('/survey/', '/apps/report/');
  });

angular.module('mgshelfApp')
  .controller('SetupCtrl', function ($scope, $location, converterService) {
    $scope.pos = [
      { index: 0, name: 'Before price amount', value: 'before' },
      { index: 1, name: 'After price amount', value: 'after' }
    ];

    $scope.question = converterService.question;
    $scope.attrs = converterService.attrs;
    $scope.translatable = converterService.translatable;

    $scope.prefillUrl = function () {
      if ($scope.question.projectUrl === '' || $scope.question.projectUrl === undefined) {
        $scope.question.projectUrl = window.location.origin + '/survey/selfserve/';
      }
    };

    $scope.isEmptyObject = function (o) {
      if (!window.jQuery) {
        var k;
        for (k in o) {
          return false;
        }
        return true;
      } else {
        return window.jQuery.isEmptyObject(o);
      }
    };

    $scope.objectHasUndefined = function (o) {
      var key;
      for (key in o) {
        if (o.hasOwnProperty(key) && o[key] === undefined) {
          return true;
        }
      }
      return false;
    };

    // initialize the 'required' question models
    if ($scope.question.hasError || $scope.isEmptyObject($scope.question)) {
      $scope.question.projectUrl = $scope.question.projectUrl;
      $scope.question.label = $scope.question.label;
      $scope.question.title = $scope.question.title;
    }

    // initialize the 'required' attrs models
    if ($scope.attrs.hasError || $scope.isEmptyObject($scope.attrs)) {
      // initialize the 'optional' attrs models
      if ($scope.isEmptyObject($scope.attrs)) {
        $scope.attrs.currencyPosition = $scope.pos[0];
        $scope.attrs.findability = false;
        $scope.attrs.popupShowName = true;
        $scope.attrs.popupShowPrice = true;
        $scope.attrs.popupShowQuantity = true;
        $scope.attrs.popupShowSubtotal = true;
      }
      $scope.attrs.shelfImage = $scope.attrs.shelfImage;
      $scope.attrs.shelfWidth = $scope.attrs.shelfWidth;
      $scope.attrs.currencySign = $scope.attrs.currencySign;
    }

    // initialize the 'required' translatable models
    if ($scope.isEmptyObject($scope.translatable)) {
      $scope.translatable.nameText = 'Name';
      $scope.translatable.priceText = 'Price';
      $scope.translatable.descText = 'Description';
      $scope.translatable.quantityText = 'Quantity';
      $scope.translatable.subtotalText = 'Subtotal';
      $scope.translatable.purchaseText = 'Purchase';
      $scope.translatable.cancelText = 'Back';
      $scope.translatable.completedText = 'Please click the "Continue" button to proceed.';
    }

    $scope.attrs.currencyPosition = $scope.pos[$scope.attrs.currencyPosition ? $scope.attrs.currencyPosition.index : 0];

    $scope.$watch('attrs.findability', function () {
      if (!$scope.attrs.findability) {
        delete $scope.attrs.delay;
      }
    });

    $scope.gotoDetail = function () {
      $scope.question.hasError = $scope.objectHasUndefined($scope.question);
      $scope.attrs.hasError = $scope.objectHasUndefined($scope.attrs);
      $scope.translatable.hasError = $scope.objectHasUndefined($scope.translatable);

      converterService.saveSession('question', $scope.question);
      converterService.saveSession('attrs', $scope.attrs);
      converterService.saveSession('translatable', $scope.translatable);

      if (!$scope.question.hasError && !$scope.attrs.hasError && !$scope.translatable.hasError) {
        $location.path('/detail');
        return true;
      }
    };
  });

/*global X2JS*/

angular.module('mgshelfApp')
  .controller('ImportCtrl', function ($scope, converterService) {
    $scope.question = converterService.question;
    $scope.attrs = converterService.attrs;
    $scope.translatable = converterService.translatable;
    $scope.rows = converterService.rows;

    $scope.clearSession = function () {
      converterService.clearSession();
    };

    $scope.isKeyExist = function (o, re) {
      var self = this,
          isFound = false,
          iqRegex;

      if (typeof o !== 'object' && angular.isArray(o)) { return; }

      iqRegex = new RegExp('^' + re +'$');
      angular.forEach(o, function (v, k) {
        if (typeof o === 'object' && !angular.isArray(o) && iqRegex.test(k)) {
          isFound = true;
        }
        if (!isFound && typeof v === 'object' && v !== null) {
          isFound = self.isKeyExist(v, re);
        }
      });
      return isFound;
    };

    var x2js = new X2JS();

    $scope.evaluateXml = function () {
      var pos, obj, imageRegexp, shelfImage;

      $scope.clearSession();

      pos = [
        { index: 0, name: 'Before price amount', value: 'before' },
        { index: 1, name: 'After price amount', value: 'after' }
      ];
      imageRegexp = /(\[rel )?([^\]]*)(\])?/; // match will return ["[rel image.jpg]", "[rel ", "image.jpg", "]"]. We want index 2

      if ($scope.importXml) {
        (function ignoreCamelcase () {
          /*jshint camelcase: false*/
          obj = x2js.xml_str2json($scope.importXml.replace(/(?! )\w+:/g, ''));

          $scope.hasError = $scope.isKeyExist(obj, 'parsererror');

          if (!$scope.hasError && angular.isObject(obj) && !angular.isArray(obj)) {
            $scope.question.projectUrl = ($scope.question.projectUrl) ? $scope.question.projectUrl : undefined;
            $scope.question.label = obj.text._label || obj.text.label;
            $scope.question.title = obj.text._title || obj.text.title;
            $scope.question.instruction = obj.text._comment || obj.text.comment;

            shelfImage = obj.text._shelf_image || obj.text.shelf_image;
            $scope.attrs.shelfImage = shelfImage.match(imageRegexp)[2];
            $scope.attrs.shelfWidth = parseInt(obj.text._shelf_width || obj.text.shelf_width);
            $scope.attrs.currencySign = obj.text._currency_sign || obj.text.currency_sign;
            if (pos[0].value === obj.text._currency_position || pos[0].value === obj.text.currency_position) {
              $scope.attrs.currencyPosition = pos[0];
            } else {
              $scope.attrs.currencyPosition = pos[1];
            }
            $scope.attrs.findability = !!parseInt(obj.text._findability || obj.text.findability);
            $scope.attrs.popupShowName = !!parseInt(obj.text._popup_show_name || obj.text.popup_show_name);
            $scope.attrs.popupShowPrice = !!parseInt(obj.text._popup_show_price || obj.text.popup_show_price);
            $scope.attrs.popupShowDesc = !!parseInt(obj.text._popup_show_desc || obj.text.popup_show_desc);
            $scope.attrs.popupShowQuantity = !!parseInt(obj.text._popup_show_quantity || obj.text.popup_show_quantity);
            $scope.attrs.popupShowSubtotal = !!parseInt(obj.text._popup_show_subtotal || obj.text.popup_show_subtotal);

            $scope.translatable.nameText = obj.text._name_text || obj.text.name_text;
            $scope.translatable.descText = obj.text._desc_text || obj.text.desc_text;
            $scope.translatable.quantityText = obj.text._quantity_text || obj.text.quantity_text;
            $scope.translatable.subtotalText = obj.text._subtotal_text || obj.text.subtotal_text;
            $scope.translatable.purchaseText = obj.text._purchase_text || obj.text.purchase_text;
            $scope.translatable.cancelText = obj.text._cancel_text || obj.text.cancel_text;
            $scope.translatable.completedText = obj.text._completed_text || obj.text.completed_text;

            angular.forEach(obj.text.row, function (row) {
              row = {
                itemName: row.__text,
                itemPrice: parseInt(row._price),
                itemImage: row._image.match(imageRegexp)[2],
                itemCoord: row._coord,
                itemWidth: parseInt(row._width)
              };
              $scope.rows.push(row);
            });

            converterService.saveSession('question', $scope.question);
            converterService.saveSession('attrs', $scope.attrs);
            converterService.saveSession('translatable', $scope.translatable);
            converterService.saveSession('rows', $scope.rows);
          }
        })();
      }
    };
  });

angular.module('mgshelfApp')
  .controller('DetailCtrl', function ($scope, $location, converterService) {
    // scroll to top
    window.scrollTo(0, 0);

    var projectUrl, shelfImage;

    projectUrl = converterService.question.projectUrl.split('?')[0];
    shelfImage = converterService.attrs.shelfImage;

    $scope.imageOffset = converterService.imageOffset;
    $scope.rows = converterService.rows;

    $scope.getRelPath = function (projectUrl, path) {
      if (path.slice(0,2) !== '//' &&
          path.slice(0,4) !== 'http' &&
          path.indexOf('/') === -1) {
        return projectUrl + '/' + path;
      } else if (path.indexOf('//') !== -1) {
        // return path.slice(path.indexOf('//'), path.length);
      }
      return path;
    };

    if (projectUrl[projectUrl.length-1] !== '/') {
      projectUrl += '/';
    }

    $scope.image = $scope.getRelPath(projectUrl, shelfImage);

    $scope.$watch('imageOffset', function () {
      $scope.ratio = $scope.imageOffset.nWidth / $scope.imageOffset.width;

      if (!isNaN($scope.ratio)) {
        angular.forEach($scope.rows, function (row) {
          // itemCoord is from import in format mgshelf:coord="x1,y1,x2,y2"
          if (row.itemCoord) {
            row.x1 = Math.round(parseInt(row.itemCoord.split(',')[0]) / $scope.ratio);
            row.y1 = Math.round(parseInt(row.itemCoord.split(',')[1]) / $scope.ratio);
            row.x2 = Math.round(parseInt(row.itemCoord.split(',')[2]) / $scope.ratio);
            row.y2 = Math.round(parseInt(row.itemCoord.split(',')[3]) / $scope.ratio);
            delete row.itemCoord;
          }
        });
      }

      converterService.saveSession('imageOffset', $scope.imageOffset);
    }, true);

    $scope.$watch('rows', function () {
      // console.log($scope.rows);
      converterService.saveSession('rows', $scope.rows);

      if ($scope.rows.length > 1) {
        $scope.detailCompleted = true;
      } else {
        $scope.detailCompleted = false;
      }
      /* // lax the requirements so users do not have to enter details to proceed
      // check if all rows are completed
      angular.forEach($scope.rows, function (row) {
        if (!row.itemName || !row.itemPrice || !row.itemImage) {
          $scope.detailCompleted = false;
        }
      });
      */
    }, true);

    $scope.getSpotStyle = function (row) {
      return {
        left: row.x1 + 'px',
        top: row.y1 + 'px',
        width: (row.x2 - row.x1) + 'px',
        height: (row.y2 - row.y1) + 'px'
      };
    };

    $scope.isCompleted = function (row) {
      if (row.itemName && row.itemPrice && row.itemImage) {
        return true;
      }
      return false;
    };

    $scope.getThumbnail = function (row) {
      // console.log(row);
      if (!row) { return; }

      return {
        width: (row.x2 - row.x1)+'px',
        height: (row.y2 - row.y1)+'px',
        background: 'url(' + $scope.image + ')',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: (row.x1*-1)+'px ' + (row.y1*-1)+'px',
        backgroundSize: $scope.imageOffset.width+'px ' + $scope.imageOffset.height+'px'
      };
    };

    $scope.editSpot = function (index) {
      $scope.row = $scope.rows[index];
      $scope.rowIndex = index;

      if (!$scope.row.isEdited) {
        $scope.openDialog();
      }
      $scope.row.isEdited = false;
    };

    $scope.openDialog = function () {
      $scope.dialog = true;
    };

    $scope.closeDialog = function () {
      $scope.dialog = false;
    };

    $scope.okDialog = function () {
      if ($scope.row.itemName && $scope.row.itemPrice && $scope.row.itemImage) {
        $scope.hasError = false;
        $scope.closeDialog();
      } else {
        $scope.hasError = true;
      }
    };

    $scope.deleteDialog = function () {
      if (!isNaN($scope.rowIndex)) {
        // delete this row
        $scope.rows.splice($scope.rowIndex, 1);
      }
      $scope.closeDialog();
    };

    $scope.gotoResult = function () {
      if ($scope.rows.length > 1 && $scope.detailCompleted) {
        $location.path('/result');
      }
    };
  });

/*global X2JS, vkbeautify, ZeroClipboard*/

angular.module('mgshelfApp')
  .controller('ResultCtrl', function ($scope, converterService) {
    var question = converterService.question,
        attrs = converterService.attrs,
        translatable = converterService.translatable,
        imageOffset = converterService.imageOffset,
        rows = converterService.rows,
        o, qAttrMap, translatableMap, rAttrMap, x2js,
        tempAttrs, key, xml, xmlStr, row, i, rowObj;

    $scope.getRelPath = function (path) {
      if (path.slice(0,2) !== '//' &&
          path.slice(0,4) !== 'http' &&
          path.indexOf('/') === -1) {
        return '[rel ' + path + ']';
      }
      return path;
    };

    $scope.ratio = imageOffset.width / imageOffset.nWidth;

    $scope.getNormalizedCoordinateAsArray = function (row) {
      var tempRow = {
        x1: Math.round(row.x1 / $scope.ratio),
        y1: Math.round(row.y1 / $scope.ratio),
        x2: Math.round(row.x2 / $scope.ratio),
        y2: Math.round(row.y2 / $scope.ratio)
      };
      return [tempRow.x1, tempRow.y1, tempRow.x2, tempRow.y2];
    };

    o = {
      root: {
        '_xmlns:mgshelf': 'http://decipherinc.com/mgshelf',
        text: {
          _label: question.label,
          title: question.title,
          comment: question.instruction,
          _optional: 1,
          _uses: 'mgshelf.1'
        }
      }
    };

    qAttrMap = {
      shelfImage: 'shelf_image',
      shelfWidth: 'shelf_width',
      currencySign: 'currency_sign',
      currencyPosition: 'currency_position',
      findability: 'findability',
      delay: 'delay',
      popupShowName: 'popup_show_name',
      popupShowPrice: 'popup_show_price',
      popupShowDesc: 'popup_show_desc',
      popupShowQuantity: 'popup_show_quantity',
      popupShowSubtotal: 'popup_show_subtotal'
    };

    translatableMap = {
      nameText: 'name_text',
      priceText: 'price_text',
      descText: 'desc_text',
      quantityText: 'quantity_text',
      subtotalText: 'subtotal_text',
      purchaseText: 'purchase_text',
      cancelText: 'cancel_text',
      completedText: 'completed_text'
    };

    rAttrMap = {
      itemPrice: 'price',
      itemDesc: 'Description',
      itemImage: 'image',
      itemWidth: 'width'
    };

    x2js = new X2JS({
      escapeMode: false // turn off escape mode
    });

    tempAttrs = angular.copy(attrs);

    for (key in qAttrMap) {
      if (qAttrMap.hasOwnProperty(key) && tempAttrs[key] !== undefined) {
        // convert true/false into 1/0
        if (tempAttrs[key] === true) {
          tempAttrs[key] = 1;
        } else if (tempAttrs[key] === false) {
          tempAttrs[key] = 0;
        }

        if (key === 'shelfImage') {
          tempAttrs[key] = $scope.getRelPath(tempAttrs[key]);
        }
        else if (key === 'currencyPosition') {
          tempAttrs[key] = tempAttrs[key].value;
        }
        o.root.text['_mgshelf:' + qAttrMap[key]] = tempAttrs[key];
      }
    }

    for (key in translatableMap) {
      if (translatableMap.hasOwnProperty(key) && translatable[key] !== undefined) {
        o.root.text['_mgshelf:' + translatableMap[key]] = translatable[key];
      }
    }

    o.root.text.col = [
      { _label: 'c1', __text: 'Quantity' },
      { _label: 'c2', __text: 'Order of click' },
      { _label: 'c3', __text: 'Time opened' }
    ];

    o.root.text.row = [];

    for (i = 0; i < rows.length; i++) {
      row = rows[i];
      rowObj = {
        _label: 'r' + (i+1).toString(),
        __text: row.itemName,
        '_mgshelf:price': (row.itemPrice) ? row.itemPrice : '',
        '_mgshelf:desc': (row.itemDesc) ? row.itemDesc : '',
        '_mgshelf:coord': $scope.getNormalizedCoordinateAsArray(row).join(',')
      };
      if (row.itemWidth) {
        rowObj['_mgshelf:width'] = row.itemWidth;
      }
      rowObj['_mgshelf:image'] = (row.itemImage) ? $scope.getRelPath(row.itemImage) : '';
      o.root.text.row.push(rowObj);
    }

    // wrap in self-exec func to apply jshint directive at specific function
    (function ignoreCamelcase () {
      /*jshint camelcase: false*/
      xml = x2js.json2xml_str(o);
      xmlStr = xml.replace(/<root[^>]*>/, '')
                  .replace(/<\/root>/, '')
                  .replace(/mgshelf:/g, '\n    mgshelf:');
    })();

    $scope.output = vkbeautify.xml(xmlStr);

    var clip = new ZeroClipboard( document.querySelector('#copy-clipboard-btn'), {
      moviePath: 'ZeroClipboard.swf'
    });

    clip.on('dataRequested', function (client) {
      client.setText($scope.output);
    });

    clip.on('noflash wrongflash', function () {
      $scope.noflash = true;
    });
  });
