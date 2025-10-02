/*global angular, $, Survey*/

/*
 * TODO: future version:
 * TODO: add 'noanswer'
 * TODO: add budget?
 * TODO: multiple images when zoomed?
 */

(function () {
  'use strict';
  angular.module('ui.bootstrap.tpls', ['template/modal/backdrop.html', 'template/modal/window.html']);

  angular.module("template/modal/backdrop.html", []).run(["$templateCache", function($templateCache) {
    $templateCache.put("template/modal/backdrop.html",
      "<div class=\"modal-backdrop fade\" ng-class=\"{in: animate}\" ng-style=\"{'z-index': 1040 + index*10}\"></div>");
  }]);

  angular.module("template/modal/window.html", []).run(["$templateCache", function($templateCache) {
    $templateCache.put("template/modal/window.html",
      "<div tabindex=\"-1\" class=\"modal fade {{ windowClass }}\" ng-class=\"{in: animate}\" ng-style=\"{'z-index': 1050 + index*10, display: 'block'}\" ng-click=\"close($event)\">\n" +
      "    <div ng-transclude></div>\n" +
      // "    <div class=\"modal-dialog\"><div class=\"modal-content\" ng-transclude></div></div>\n" +
      "</div>");
  }]);

  var mgshelf = angular.module('mgshelf', ['ngMagnify', 'ui.bootstrap', 'ui.bootstrap.tpls']);

  mgshelf.value('prefix', 'mgshelf');

  mgshelf.service('ConfigService', ['options', function (options) {
    this.prefix = 'mgshelf';

    this.classname = {
      container: 'sq-mgshelf-container',
      magnify: 'sq-mgshelf-magnify',
      cart: 'sq-mgshelf-cart',
      detail: 'sq-mgshelf-detail',
      glass: 'magnify-glass',
      image: 'magnify-image'
    };

    this.$surveyContainer = $('#surveyContainer').length ? $('#surveyContainer') : $('body');

    this.$question = $('#question_' + options.label);
    this.$container = this.$question.find('.' + this.classname.container);
    this.$cart = this.$container.find('.' + this.classname.cart);
    this.$magnify = this.$container.find('.' + this.classname.magnify);
    this.$detail = this.$container.find('.' + this.classname.detail);

  }]);

  mgshelf.service('DataService', ['options', 'ConfigService',
    function (options, ConfigService) {
      var _self = this;
      this.data = {
        imagesLoaded: false,
	isIE: navigator.userAgent.indexOf("MSIE ") > -1 || navigator.userAgent.indexOf("Trident/") > -1,
      };
	    console.log(this.data.isIE)

      this.currentOrder = 0;

      this.overallTime = {
        start: 0,
        end: 0,
        total: 0
      };

	    //console.log(options)
      this.imageLarge = {};
      this.minSelections = options.mgshelf.minSelections
      this.maxSelections = options.mgshelf.maxSelections
      this.totalItemsSelected = 0;
      this.rowForceDisabled = false;

      this.disableRowOnPurchase = options.mgshelf.disableRowOnPurchase
      this.disabledRows = options.mgshelf.disabledRows
      if (this.disabledRows) {
	this.disabledRows = this.disabledRows.split(';');
      }

      var items = [], item, quantity, order, timeTotal;
      angular.forEach(options.rows, function (row, rowIndex) {
        item = { index: row.index, label: row.label, name: row.text, price: parseFloat(row.mgshelf.price),desc: row.mgshelf.desc, image: row.mgshelf.image, coord: row.mgshelf.coord, currentImage: 0, maxImage: 0, setWidth: row.mgshelf.width, disable: row.mgshelf.disable};
        // check default quantity
        quantity = parseInt(ConfigService.$question.find("input[name^='ans']").eq(rowIndex*3).val());
        if (!isNaN(quantity) && quantity > 0) {
          item.quantity = quantity;
          item.inCart = true;
          _self.totalItemsSelected++;
        }
	
	order = parseInt(ConfigService.$question.find("input[name^='ans']").eq((rowIndex*3)+1).val());
	if (!isNaN(order) && order > 0) {
	  item.order = order;
	  _self.currentOrder = _self.currentOrder+1;
	}

	timeTotal = parseInt(ConfigService.$question.find("input[name^='ans']").eq((rowIndex*3)+2).val());
	if (!isNaN(timeTotal) && timeTotal > 0) {
	  item.timeTotal = timeTotal;
	}

        angular.forEach(_self.disabledRows, function(row2, rowIndex2) {
		 if (row.mgshelf.coord == row2) {
	                 item.disabled = 1;
			 item.disable = true; // this is a permanent disable.
  		 }
        });

	if (item.quantity > 0 && _self.disableRowOnPurchase) {
	  //console.log('row force disabled and disabled row is switched on for purcahses');
	  item.disabled = true;
	}
	//row image now accepts a comma separated list of images. 
	item.allImages = row.mgshelf.image.split(',');
	item.maxImage = item.allImages.length - 1
	
        items.push(item);
      });
      this.items = items;

      //console.log(this.items)

      this.setItem = function (row, rowIndex) {
        this.items[rowIndex] = row;
      };

      this.getItem = function (rowIndex) {
        return this.items[rowIndex];
      };
    }]);

  mgshelf.factory('LoadImagesFactory', ['$rootScope', 'options', 'ConfigService', 'DataService',
    function ($rootScope, options, ConfigService, DataService) {
      var loadImages, imgCounter, img, imgLarge, isLoaded;

      loadImages = function () {
        imgCounter = 0;
        imgLarge = new Image();
        imgLarge.onload = function () {
          DataService.imageLarge.width = imgLarge.width;
          DataService.imageLarge.height = imgLarge.height;
          angular.forEach(options.rows, function (row, rowIndex) {
	     angular.forEach(DataService.items[rowIndex].allImages, function (productImage, productImageIndex) {
                img = new Image();
                img.onload = function () {
		  if ( !DataService.items[rowIndex].width ) {
		    //If image width does not exist, then it means its a new image that has been loaded for one product. Therefore image counter should increaes.
		    DataService.items[rowIndex].width = this.width;
		    imgCounter++;
		  }
		 
                  // reset to the largest width of the group of images for this product.
		  if (DataService.items[rowIndex].width < this.width) {
                    DataService.items[rowIndex].width = this.width;
		  }
                  DataService.items[rowIndex].height = this.height;
                  
		  //imgCounter++;
                  if (imgCounter === options.rows.length) {
                    $rootScope.$apply(function () {
                      DataService.data.imagesLoaded = true;
                    });
                  }
                };
                //img.src = row.mgshelf.image; //original
	        //img.src = DataService.items[rowIndex].allImages[0] //updated
		img.src = productImage
             });
          });
        };
        imgLarge.src = options.mgshelf.shelf_image;
      };

      isLoaded = loadImages();
    }]);

  mgshelf.service('CoordService', ['options', 'ConfigService', 'DataService',
    function (options, ConfigService, DataService) {
      this.getCoord = function (evt) {
        var glass, image, bgp, px, py, coord, tl, tt, br, bb,
          thisIndex = undefined;

        glass = ConfigService.$magnify.find('.' + ConfigService.classname.glass);
        image = ConfigService.$magnify.find('.' + ConfigService.classname.image);

        if (glass.length) {
          bgp = glass.css('background-position').split(' ');
          px = (parseFloat(bgp[0]) - glass.width()/2)*-1;
          py = (parseFloat(bgp[1]) - glass.height()/2)*-1;
        }
        // if mobile devices or glass is undefined, get px,py using another method
        if (!glass.length || options.device.mobileDevice) {
          px = evt.offsetX * (DataService.imageLarge.width / image.width());
          py = evt.offsetY * (DataService.imageLarge.height / image.height());
        }
        // iterate thru the rows and see if px, py are in one of these coords
        $.each(options.rows, function (rowIndex, row) {
          coord = row.mgshelf.coord.split(',');
          tl = parseInt(coord[0]); // top left
          tt = parseInt(coord[1]); // top top
          br = parseInt(coord[2]); // bottom right
          bb = parseInt(coord[3]); // bottom bottom

          // if found, break loop and return row object
          if ((px > tl) && (px < br) && (py > tt) && (py < bb)) {
            thisIndex = rowIndex;
            return false;
          }
        });

        return thisIndex;
      };
    }]);

  mgshelf.filter('customCurrency', ['$filter',
    function ($filter) {
      return function (value, currencySign, currencyPosition) {
        // use built-in ng.filter:number
        var newValue = $filter('number')(value, 2);
        if (currencyPosition === 'before') {
          newValue = currencySign + newValue;
        } else {
          newValue = newValue + ' ' + currencySign;
        }
        return newValue;
      };
    }]);

  mgshelf.filter('purchasedItem', function () {
    return function (items) {
      var output = [];

      angular.forEach(items, function (item, itemIndex) {
        if (item.quantity > 0 || item.inCart) {
          output.push(item);
        }
      });

      return output;
    };
  });

  mgshelf.controller('QuestionCtrl', ['$scope', 'options', 'ConfigService', 'DataService',
    function ($scope, options, ConfigService, DataService) {
      $scope.debug = Survey.question.mgshelf.debug;

      $scope.rows = DataService.items;

      // make sure quantity is in integer
      $scope.changeToNumber = function (row) {
        row.quantity = parseInt(row.quantity);
        row.inCart = (row.quantity) ? true : false;
      };
    }]);

  mgshelf.controller('ContainerCtrl', ['$scope', '$timeout', '$modal', 'options', 'ConfigService', 'DataService', 'LoadImagesFactory',
    function ($scope, $timeout, $modal, options, ConfigService, DataService, LoadImagesFactory) {
      $scope.data = DataService.data;
      $scope.delay = options.mgshelf.delay;

      $scope.$watch('data.imagesLoaded', function () {
        if ($scope.data.imagesLoaded) {
          var myDelay = function () {
            if ($scope.delay > 0) {
              $timeout(function () {
                $scope.delay--;
                myDelay();
              }, 1000);
            } else {
              DataService.overallTime.start = (new Date()).getTime();
            }
          };
          myDelay();
        }
      });
    }]);

  mgshelf.controller('CartCtrl', ['$scope', 'options', 'ConfigService', 'DataService', '$modal',
    function ($scope, options, ConfigService, DataService, $modal) {
      $scope.data = DataService.data;
      $scope.items = DataService.items;

      $scope.$watch('items', function () {
        $scope.cartCounter = 0;

        angular.forEach($scope.items, function (item, itemIndex) {
          if (item.quantity > 0) {
            $scope.cartCounter += item.quantity;
          }
        });

        // enable continue button here
        if ($scope.cartCounter > 0 && DataService.totalItemsSelected >= DataService.minSelections) {
          Survey.question.commonDQ.completed(options.label);
        } else {
          Survey.question.commonDQ.notCompleted(options.label);
        }
      }, true);

      $scope.openCartDialog = function () {
        var cartInstance = $modal.open({
          templateUrl: options.label + '-cart.html',
          controller: CartInstanceCtrl,
          // keyboard: false,
          windowClass: 'bs-modal cart-modal',
          resolve: {
            items: function () {
              return $scope.items;
            }
          }
        });

        cartInstance.result.then(function (items) {
          // $modal.close
          $scope.items = items;
          removeItemFromCart($scope);
        }, function () {
          // $modal.dismiss
          removeItemFromCart($scope);
        });

	function removeDisabledRow(item) {
		item.disabled = 0;
		let cid = "#disabled-item-cover-" + item.label
		$ (cid).remove();
	}

        function removeItemFromCart ($scope) {
	  var newTotal = 0;
          angular.forEach($scope.items, function (item, itemIndex) {
		  console.log(item)
            if (!item.quantity && !item.disable) {
              item.inCart = false;
	      removeDisabledRow(item)
            }
            
            if (item.inCart) {
		newTotal++;
	    }	
          });
	  DataService.totalItemsSelected = newTotal;
        }
      };

      var CartInstanceCtrl = function ($scope, $modalInstance, items) {
        $scope.items = items;

        $scope.$watch('items', function () {
          $scope.total = 0;

          angular.forEach($scope.items, function (item, itemIndex) {
            if (item.quantity > 0) {
              $scope.total += (item.quantity * item.price);
            }
          });
        }, true);

        $scope.ok = function () {
          $modalInstance.close($scope.items);
        };
      };
    }]);

  mgshelf.controller('MagnifyCtrl', ['$scope', 'options', 'ConfigService', 'DataService', 'CoordService', '$modal',
    function ($scope, options, ConfigService, DataService, CoordService, $modal) {
      $scope.data = DataService.data;
      $scope.imageSrc = options.mgshelf.shelf_image;
      $scope.items = DataService.items;

      $scope.show = {
        findability: options.mgshelf.findability,
        popupName: options.mgshelf.popup_show_name,
        popupPrice: options.mgshelf.popup_show_price,
        popupDesc: options.mgshelf.popup_show_desc,
        popupQuantity: options.mgshelf.popup_show_quantity,
        popupSubtotal: options.mgshelf.popup_show_subtotal
      };

	function disableRow(row) {
	    let coord = row.coord
	    let tempClassName = "disabled-item-cover";
	    let tempIdName = "disabled-item-cover-" + row.label;
	
	    let scaleRatio = $ ('.magnify-container').width() / DataService.imageLarge.width;
	    
	    let itemcoord = row.coord.split(',');
	    let tleft = parseInt(itemcoord[0]); // top left
	    let ttop = parseInt(itemcoord[1]); // top top
	    let bright = parseInt(itemcoord[2]); // bottom right
	    let bbottom= parseInt(itemcoord[3]); // bottom bottom
	    let cwidth = $ ('.magnify-container').width();
	    
	    $ ('.magnify-container').prepend('<div id="' + tempIdName + '" class="' + tempClassName  + '"/>');
	    $ ('#'+tempIdName).css({
	            'width': (bright-tleft)*scaleRatio,
	            'height': (bbottom-ttop)*scaleRatio,
	            'z-index': '1',
	            'background-color': 'red',
	            'opacity': '0.6',
	            'position': 'absolute',
	            'left': tleft*scaleRatio,
	            'top': ttop*scaleRatio,});
	}

        function maxSelectionReached() {
	  if (DataService.maxSelections == 0  || DataService.totalItemsSelected < DataService.maxSelections) {
	    return false;
	  }
          return true
        }
	
	$scope.$watch('data.imagesLoaded', function () {
          if ($scope.data.imagesLoaded) {	
	    //if (DataService.disabledRows.length > 0) {
	      angular.forEach($scope.items, function (row, rowIndex) {
		/*if (rowIndex < 3) {
			console.log(row)
		}*/
	        if (row.disabled || row.disable) {
	          disableRow(row)
	        }
	      });
	    //}
	  }
        });

      $scope.checkCoord = function (evt) {
        var rowIndex = CoordService.getCoord(evt);

        if (!isNaN(rowIndex)) {
          // open dialog
          $scope.item = $scope.items[rowIndex];
          if (!$scope.item.disable && !$scope.item.disabled && !maxSelectionReached()) {
            $scope.openDetailDialog();
	  }
        }
      };

      $scope.openDetailDialog = function () {
        var timeStart = (new Date()).getTime();
        $scope.quantity = $scope.item.quantity;
	      //console.log('this must be called!')

        var detailInstance = $modal.open({
          templateUrl: options.label + '-detail.html',
          controller: DetailInstanceCtrl,
          // keyboard: false,
          windowClass: 'bs-modal detail-modal',
          resolve: {
            item: function () {
              return $scope.item;
            },
            show: function () {
              return $scope.show;
            }
          }
        });

        detailInstance.result.then(function (result) {
          // $modal.close
          $scope.item = result.item;
          calculateTimeElapsed($scope, timeStart);

          // if findability and completed
          if (result && result.hasOwnProperty('completed')) {
            DataService.data.completed = result.completed;
            DataService.overallTime.total = ((new Date()).getTime() - DataService.overallTime.start) / 1000;
          }

	  if ($scope.item.quantity > 0 && DataService.disableRowOnPurchase) {
		$scope.item.disabled = 1;
                disableRow($scope.item)
	  }
        }, function () {
          // $modal.dismiss
          // restore the previous quantity
          $scope.item.quantity = $scope.quantity;
          calculateTimeElapsed($scope, timeStart);
        });

        function calculateTimeElapsed($scope, timeStart) {
          // timeElapsed is in second
          $scope.item.timeElapsed += ((new Date()).getTime() - timeStart) / 1000;
          $scope.item.timeTotal = Math.round($scope.item.timeElapsed);
        }
      };

      var DetailInstanceCtrl = function ($scope, $modalInstance, item, show) {
        $scope.item = item;
        $scope.quantity = $scope.item.quantity;

        $scope.findability = show.findability;
        $scope.popupShowName = show.popupName;
        $scope.popupShowPrice = show.popupPrice;
        $scope.popupShowdesc = show.popupdesc;
        $scope.popupShowQuantity = show.popupQuantity;
        $scope.popupShowSubtotal = show.popupSubtotal;
        $scope.popupShowNav = item.maxImage > 0;
	$scope.disablePrev = item.currentImage == 0;
	$scope.disableNext = item.currentImage == item.maxImage;

        // this is findability question and only allow 1 selection
        if ($scope.findability) {
          $scope.item.quantity = 1;
        }

        if (isNaN($scope.item.order)) {
          $scope.item.order = ++DataService.currentOrder;
        }

        if (isNaN($scope.item.timeElapsed)) {
          $scope.item.timeElapsed = 0;
        };

        $scope.ok = function () {
          $scope.item.inCart = ($scope.item.quantity > 0) ? true : false;

          if ($scope.item.inCart) {
            DataService.totalItemsSelected++;
          }

          if ($scope.findability) {
            $modalInstance.close({ item: $scope.item, completed: true });
          } else {
            $modalInstance.close({ item: $scope.item });
          }
        };

        $scope.cancel = function () {
          $modalInstance.dismiss('cancel');
        };

        $scope.next = function() {
          if ($scope.item.currentImage < $scope.item.maxImage) {
	          $scope.item.currentImage = $scope.item.currentImage + 1;
		  $scope.disablePrev = false;
	  }
	  if ($scope.item.currentImage == $scope.item.maxImage) {
		$scope.disableNext = true;
	  }
        }

        $scope.prev = function() {
          if ($scope.item.currentImage > 0) {
                  $scope.item.currentImage = $scope.item.currentImage - 1;
		  $scope.disableNext = false;
          }
	
	  if ($scope.item.currentImage == 0) {
	  	 $scope.disablePrev = true;
	  }
        }

      };
    }]);

  mgshelf.controller('NoanswerCtrl', ['$scope', 'options', 'ConfigService', 'DataService',
    function ($scope, options, ConfigService, DataService) {

    }]);

  mgshelf.controller('TotaltimeCtrl', ['$scope', 'options', 'ConfigService', 'DataService',
    function ($scope, options, ConfigService, DataService) {
      $scope.debug = Survey.question.mgshelf.debug;
      $scope.overallTime = DataService.overallTime;
    }]);
})();
