import axios from "axios";

var Interval;
var holiday;
var RealtimeStockcode = null;
var RealtimeIndcode = null;
var stockListM = [];
var showBadge = 1;
var BadgeContent = 1;
var BadgeType = 1;
var userId = null;

var getGuid = () => {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    var r = (Math.random() * 16) | 0,
      v = c == "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

var getHoliday = () => {
  let url = "https://x2rr.github.io/funds/holiday.json";
  return axios.get(url);
};

var checkHoliday = date => {
  if (!holiday || !holiday.data) return false;
  var nowMonth = date.getMonth() + 1;
  var nowYear = date.getFullYear();
  var strDate = date.getDate();
  if (nowMonth >= 1 && nowMonth <= 9) {
    nowMonth = "0" + nowMonth;
  }
  if (strDate >= 0 && strDate <= 9) {
    strDate = "0" + strDate;
  }

  let check = false;
  var nowDate = nowMonth + "-" + strDate;
  let holidayList = holiday.data;
  for (const year in holidayList) {
    if (holidayList.hasOwnProperty(year)) {
      const yearData = holidayList[year];
      if (year == nowYear) {
        for (const day in yearData) {
          if (yearData.hasOwnProperty(day)) {
            const dayData = yearData[day];
            if (nowDate == day && dayData.holiday) {
              check = true;
            }
          }
        }
      }
    }
  }
  return check;
};

var isDuringDate = () => {
  var zoneOffset = 8;
  var offset8 = new Date().getTimezoneOffset() * 60 * 1000;
  var nowDate8 = new Date().getTime();
  var curDate = new Date(nowDate8 + offset8 + zoneOffset * 60 * 60 * 1000);

  if (checkHoliday(curDate)) {
    return false;
  }
  var beginDateAM = new Date();
  var endDateAM = new Date();
  var beginDatePM = new Date();
  var endDatePM = new Date();

  beginDateAM.setHours(9, 30, 0);
  endDateAM.setHours(11, 35, 0);
  beginDatePM.setHours(13, 0, 0);
  endDatePM.setHours(15, 5, 0);
  if (curDate.getDay() == "6" || curDate.getDay() == "0") {
    return false;
  } else if (curDate >= beginDateAM && curDate <= endDateAM) {
    return true;
  } else if (curDate >= beginDatePM && curDate <= endDatePM) {
    return true;
  } else {
    return false;
  }
};

var formatNum = val => {
  let num = parseFloat(val);
  let absNum = Math.abs(num);
  if (absNum < 10) {
    return num.toFixed(2);
  } else if (absNum < 100) {
    return num.toFixed(1);
  } else if (absNum < 1000) {
    return num.toFixed(0);
  } else if (absNum < 10000) {
    return (num / 1000).toFixed(1) + 'k';
  } else if (absNum < 1000000) {
    return (num / 1000).toFixed(0) + 'k';
  } else if (absNum < 10000000) {
    return (num / 1000000).toFixed(1) + 'M';
  } else {
    return (num / 1000000).toFixed(0) + 'M';
  }
}

var setBadge = (stockcode, Realtime, type) => {
  if (type == 3) {
    let url =
      "https://push2.eastmoney.com/api/qt/ulist.np/get?fltt=2&fields=f3&secids=" +
      stockcode +
      "&_=" +
      new Date().getTime();
    axios.get(url).then((res) => {
      let data = res.data.data.diff;
      let text = data[0].f3.toString();
      let num = data[0].f3;
      chrome.action.setBadgeText({ text: text });
      let color = Realtime ? (num >= 0 ? "#F56C6C" : "#4eb61b") : "#4285f4";
      chrome.action.setBadgeBackgroundColor({ color: color });
    }).catch(() => {});
  } else if (type == 1) {
    if (!stockcode) return;
    let url =
      "https://push2.eastmoney.com/api/qt/ulist.np/get?fltt=2&fields=f2,f3,f4,f12,f13,f14,f18&secids=" +
      stockcode +
      "&_=" +
      new Date().getTime();
    axios.get(url).then((res) => {
      let data = res.data.data.diff;
      let val = data[0];
      let textStr = null;
      let sumNum = 0;

      if (BadgeType == 1) {
        textStr = val.f3.toString();
        sumNum = val.f3;
      } else {
        let slt = stockListM.filter((item) => item.market + "." + item.code === stockcode);
        let num = slt.length > 0 && slt[0].num ? slt[0].num : 0;
        let dayGain = (val.f2 - val.f18) * num;
        sumNum = dayGain;
        textStr = num > 0 ? formatNum(dayGain) : "0";
      }

      chrome.action.setBadgeText({ text: textStr });
      let color = Realtime ? (sumNum >= 0 ? "#F56C6C" : "#4eb61b") : "#4285f4";
      chrome.action.setBadgeBackgroundColor({ color: color });
    }).catch(() => {});
  } else if (type == 2) {
    if (stockListM.length === 0) return;
    let secids = stockListM.map((val) => val.market + "." + val.code).join(",");
    let url =
      "https://push2.eastmoney.com/api/qt/ulist.np/get?fltt=2&fields=f2,f3,f12,f13,f18&secids=" +
      secids +
      "&_=" +
      new Date().getTime();
    axios.get(url).then((res) => {
      let data = res.data.data.diff;
      let totalGains = 0;
      let totalAmount = 0;

      data.forEach((val) => {
        let slt = stockListM.filter((item) => item.code == val.f12);
        let num = slt.length > 0 && slt[0].num ? slt[0].num : 0;
        totalAmount += val.f2 * num;
        totalGains += (val.f2 - val.f18) * num;
      });

      let textStr = null;
      let sumNum = 0;
      if (BadgeType == 1) {
        if (totalAmount == 0) {
          textStr = "0";
          sumNum = 0;
        } else {
          textStr = ((totalGains * 100) / (totalAmount - totalGains)).toFixed(2);
          sumNum = parseFloat(textStr);
        }
      } else {
        sumNum = totalGains;
        textStr = formatNum(totalGains);
      }

      chrome.action.setBadgeText({ text: textStr });
      let color = Realtime ? (sumNum >= 0 ? "#F56C6C" : "#4eb61b") : "#4285f4";
      chrome.action.setBadgeBackgroundColor({ color: color });
    }).catch(() => {});
  }
};

var startInterval = (code, type = 1) => {
  endInterval();
  let Realtime = isDuringDate();
  setBadge(code, Realtime, type);
  let time = 10 * 1000;
  Interval = setInterval(() => {
    if (isDuringDate()) {
      setBadge(code, true, type);
    } else {
      chrome.action.setBadgeBackgroundColor({ color: "#4285f4" });
    }
  }, time);
};

var endInterval = () => {
  clearInterval(Interval);
  chrome.action.setBadgeText({ text: "" });
};

var runStart = (RealtimeStockcode, RealtimeIndcode) => {
  if (showBadge == 1 && BadgeContent == 1) {
    if (RealtimeStockcode) {
      startInterval(RealtimeStockcode, 1);
    } else {
      endInterval();
    }
  } else if (showBadge == 1 && BadgeContent == 2) {
    startInterval(null, 2);
  } else if (showBadge == 1 && BadgeContent == 3) {
    if (RealtimeIndcode) {
      startInterval(RealtimeIndcode, 3);
    } else {
      endInterval();
    }
  } else {
    endInterval();
  }
};

var getData = () => {
  chrome.storage.sync.get(
    ["holiday", "stockListM", "RealtimeStockcode", "RealtimeIndcode", "showBadge", "BadgeContent", "BadgeType", "userId"],
    res => {
      RealtimeStockcode = res.RealtimeStockcode ? res.RealtimeStockcode : null;
      RealtimeIndcode = res.RealtimeIndcode ? res.RealtimeIndcode : null;
      stockListM = res.stockListM ? res.stockListM : [];
      showBadge = res.showBadge ? res.showBadge : 1;
      BadgeContent = res.BadgeContent ? res.BadgeContent : 1;
      BadgeType = res.BadgeType ? res.BadgeType : 1;
      if (res.userId) {
        userId = res.userId;
      } else {
        userId = getGuid();
        chrome.storage.sync.set({ userId: userId });
      }
      if (res.holiday) {
        holiday = res.holiday;
        runStart(RealtimeStockcode, RealtimeIndcode);
      } else {
        getHoliday().then(res => {
          chrome.storage.sync.set({ holiday: res.data }, () => {
            holiday = res.data;
            runStart(RealtimeStockcode, RealtimeIndcode);
          });
        }).catch(err => {
          chrome.storage.sync.set({ holiday: {} }, () => {
            holiday = {};
            runStart(RealtimeStockcode, RealtimeIndcode);
          });
        });
      }
    }
  );
};

getData();

chrome.contextMenus.create({
  id: "openWindow",
  title: "以独立窗口模式打开",
  contexts: ["action"]
});

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId === "openWindow") {
    chrome.windows.create({
      url: chrome.runtime.getURL("popup/popup.html"),
      width: 700,
      height: 550,
      top: 200,
      type: "popup",
    }, (e) => {
      chrome.windows.update(e.id, { focused: true });
    });
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type == "DuringDate") {
    let DuringDate = isDuringDate();
    sendResponse({ farewell: DuringDate });
  }
  if (request.type == "refresh") {
    getData();
  }
  if (request.type == "refreshHoliday") {
    holiday = request.data;
  }
  if (request.type == "refreshBadgeStock") {
    let textStr = request.data.textStr;
    let sumNum = request.data.sumNum;
    chrome.action.setBadgeText({ text: textStr });
    let color = isDuringDate() ? (sumNum >= 0 ? "#F56C6C" : "#4eb61b") : "#4285f4";
    chrome.action.setBadgeBackgroundColor({ color: color });
  }
  if (request.type == "endInterval") {
    endInterval();
  }
  if (request.type == "startInterval") {
    startInterval(request.id);
  }
  if (request.type == "refreshOption") {
    switch (request.data.type) {
      case "showBadge":
        showBadge = request.data.value;
        break;
      case "BadgeContent":
        BadgeContent = request.data.value;
        break;
      case "BadgeType":
        BadgeType = request.data.value;
        break;
    }
    getData();
  }
  if (request.type == "refreshBadge") {
    let textstr = null;
    let num = 0;
    if (BadgeType == 1) {
      textstr = request.data.gszzl;
      num = parseFloat(request.data.gszzl);
    } else {
      num = parseFloat(request.data.gains);
      textstr = formatNum(request.data.gains);
    }
    chrome.action.setBadgeText({ text: textstr });
    let color = isDuringDate() ? (num >= 0 ? "#F56C6C" : "#4eb61b") : "#4285f4";
    chrome.action.setBadgeBackgroundColor({ color: color });
  }
});
