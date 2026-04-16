<template>
  <div
    id="app"
    class="container"
    ref="app"
    :class="containerClass"
    :style="[zoom, grayscale, opacity]"
  >
    <div>
      <div
        class="tab-row"
        v-if="isGetStorage"
        v-loading="loadingInd"
        :element-loading-background="
          darkMode ? 'rgba(0, 0, 0, 0.9)' : 'rgba(255, 255, 255, 0.9)'
        "
        :style="seciList.length > 0 ? { minHeight: '55px' } : {}"
      >
        <div
          v-for="(el, index) in indFundData"
          :draggable="isEdit"
          class="tab-col indFund"
          :class="drag"
          :key="el.f12"
          @click.stop="!isEdit && indDetail(el)"
          @dragstart="handleDragStart($event, el)"
          @dragover.prevent="handleDragOver($event, el)"
          @dragenter="handleDragEnter($event, el, index)"
          @dragend="handleDragEnd($event, el)"
        >
          <h5>
            {{ el.f14 }}
            <span
              v-if="isEdit"
              @click="dltIndFund(index)"
              class="dltBtn edit red btn"
              >✖</span
            >
          </h5>
          <p :class="el.f3 >= 0 ? 'up' : 'down'">
            {{ el.f2
            }}<input
              v-if="isEdit && BadgeContent == 3"
              @click="sltInd(el)"
              :class="el.f13 + '.' + el.f12 == RealtimeIndcode ? 'slt' : ''"
              class="btn edit"
              style="margin-left:5px"
              value="✔"
              type="button"
            />
          </p>
          <p :class="el.f3 >= 0 ? 'up' : 'down'">
            {{ el.f4 }}&nbsp;&nbsp;{{ el.f3 }}%
          </p>
        </div>
        <div v-if="isEdit && indFundData.length < 4" class="tab-col">
          <div
            v-if="!showAddSeciInput"
            class="addSeci"
            @click="() => (showAddSeciInput = true)"
          >
            添加
          </div>
          <div v-else>
            <div style="padding-top:2px">
              <el-select
                size="mini"
                :popper-append-to-body="false"
                v-model="sltSeci"
                style="width:110px"
                placeholder="请选择"
              >
                <el-option
                  v-for="item in userSeciList"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                ></el-option>
              </el-select>
            </div>
            <div style="margin-top:4px">
              <input
                class="btn"
                type="button"
                value="取消"
                @click="() => (showAddSeciInput = false)"
              />
              <input class="btn" type="button" value="确定" @click="saveSeci" />
            </div>
          </div>
        </div>
      </div>
      <div v-if="isEdit" class="input-row">
        <span>添加股票:</span>
        <el-select
          v-model="stockcode"
          multiple
          filterable
          :popper-append-to-body="false"
          remote
          size="mini"
          reserve-keyword
          @visible-change="selectChange"
          placeholder="请输入股票代码、名称或拼音搜索"
          :remote-method="remoteMethod"
          :loading="loading"
          style="width:300px"
        >
          <el-option
            v-for="item in searchOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
            <span style="float: left">{{ item.label }}</span>
            <span
              style="float: right; color: #8492a6; font-size: 13px;margin-right:20px;padding-right:15px"
              >{{ item.code }}</span
            >
          </el-option>
        </el-select>
        <input @click="save" class="btn" type="button" value="确定" />
      </div>
      <div
        v-if="isGetStorage"
        v-loading="loadingList"
        :element-loading-background="
          darkMode ? 'rgba(0, 0, 0, 0.9)' : 'rgba(255, 255, 255, 0.9)'
        "
        class="table-row"
        style="min-height:160px"
      >
        <table :class="tableHeight">
          <thead>
            <tr>
              <th class="align-left">股票名称（{{ dataList.length }}）</th>
              <th v-if="isEdit">股票代码</th>
              <th v-if="!isEdit">现价</th>
              <th
                style="text-align:center"
                v-if="isEdit && (showCostRate || showCost)"
              >
                成本价
              </th>
              <th @click="sortList('amount')" v-if="showAmount" class="pointer">
                持仓市值
                <span :class="sortType.amount" class="down-arrow"></span>
              </th>
              <th
                @click="sortList('costGains')"
                v-if="showCost"
                class="pointer"
              >
                持仓盈亏
                <span :class="sortType.costGains" class="down-arrow"></span>
              </th>
              <th
                @click="sortList('costGainsRate')"
                v-if="showCostRate"
                class="pointer"
              >
                收益率
                <span :class="sortType.costGainsRate" class="down-arrow"></span>
              </th>
              <th @click="sortList('changePercent')" class="pointer">
                涨跌幅
                <span :class="sortType.changePercent" class="down-arrow"></span>
              </th>
              <th @click="sortList('dayGains')" v-if="showGains" class="pointer">
                日盈亏
                <span :class="sortType.dayGains" class="down-arrow"></span>
              </th>
              <th v-if="!isEdit">更新时间</th>
              <th
                style="text-align:center"
                v-if="
                  isEdit &&
                    (showAmount || showGains || showCost || showCostRate)
                "
              >
                持仓股数
              </th>
              <th v-if="isEdit && BadgeContent == 1">特别关注</th>
              <th v-if="isEdit">删除</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(el, index) in dataList"
              :key="el.code"
              :draggable="isEdit"
              :class="[drag, limitClass(el)]"
              @dragstart="handleDragStart($event, el)"
              @dragover.prevent="handleDragOver($event, el)"
              @dragenter="handleDragEnter($event, el, index)"
              @dragend="handleDragEnd($event, el)"
            >
              <td
                :class="
                  isEdit ? 'fundName-noclick align-left' : 'fundName align-left'
                "
                :title="el.name"
                @click.stop="!isEdit && stockDetail(el)"
              >
                {{ el.name }}
              </td>
              <td v-if="isEdit">{{ el.code }}</td>
              <td v-if="!isEdit" :class="el.changePercent >= 0 ? 'up' : 'down'">{{ el.price }}</td>
              <td v-if="isEdit && (showCostRate || showCost)">
                <input
                  class="btn num"
                  placeholder="成本价"
                  v-model="el.cost"
                  @input="changeCost(el, index)"
                  type="text"
                />
              </td>
              <td v-if="showAmount">
                {{
                  parseFloat(el.amount).toLocaleString("zh", {
                    minimumFractionDigits: 2,
                  })
                }}
              </td>
              <td v-if="showCost" :class="el.costGains >= 0 ? 'up' : 'down'">
                {{
                  parseFloat(el.costGains).toLocaleString("zh", {
                    minimumFractionDigits: 2,
                  })
                }}
              </td>
              <td
                v-if="showCostRate"
                :class="el.costGainsRate >= 0 ? 'up' : 'down'"
              >
                {{ el.cost > 0 ? el.costGainsRate + "%" : "" }}
              </td>
              <td :class="el.changePercent >= 0 ? 'up' : 'down'">{{ el.changePercent }}%</td>
              <td v-if="showGains" :class="el.dayGains >= 0 ? 'up' : 'down'">
                {{
                  parseFloat(el.dayGains).toLocaleString("zh", {
                    minimumFractionDigits: 2,
                  })
                }}
              </td>
              <td v-if="!isEdit">
                {{ el.updateTime }}
              </td>
              <th
                style="text-align:center"
                v-if="
                  isEdit &&
                    (showAmount || showGains || showCost || showCostRate)
                "
              >
                <input
                  class="btn num"
                  placeholder="持仓股数"
                  v-model="el.num"
                  @input="changeNum(el, index)"
                  type="text"
                />
              </th>
              <td v-if="isEdit && BadgeContent == 1">
                <input
                  @click="slt(el.secid)"
                  :class="el.secid == RealtimeStockcode ? 'slt' : ''"
                  class="btn edit"
                  value="✔"
                  type="button"
                />
              </td>
              <td v-if="isEdit">
                <input
                  @click="dlt(el.code, el.secid)"
                  class="btn red edit"
                  value="✖"
                  type="button"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <p v-if="isEdit" class="tips">
      特别关注：指定一只股票，在扩展图标角标中实时显示其涨跌幅或盈亏，请在设置中选择角标类型与内容。
    </p>

    <div v-show="isEdit" class="input-row gear-input-row">
      <el-switch
        v-model="darkMode"
        @change="changeDarkMode"
        active-color="#484848"
        inactive-color="#13ce66"
        inactive-text="标准模式"
        active-text="暗色模式"
      >
      </el-switch>
      <span class="slider-title">界面灰度：</span>
      <el-slider
        class="slider"
        v-model="grayscaleValue"
        @change="changeGrayscaleValue"
        :format-tooltip="formatTooltip"
      ></el-slider>
      <span class="slider-title">透明度：</span>
      <el-slider
        class="slider"
        :max="90"
        v-model="opacityValue"
        @change="changeOpacityValue"
        :format-tooltip="formatTooltip"
      ></el-slider>
    </div>

    <div class="input-row">
      <input class="btn" type="button" @click="market" value="行情中心" />
      <input
        class="btn"
        v-if="isDuringDate"
        type="button"
        :value="isLiveUpdate ? '暂停更新' : '实时更新'"
        :title="
          isLiveUpdate ? '正在实时更新，点击暂停' : '已暂停，点击切换为实时更新'
        "
        @click="changeLiveUpdate"
      />
      <input class="btn" v-if="!isDuringDate" type="button" value="休市中" />
      <input
        class="btn"
        type="button"
        :value="isEdit ? '完成编辑' : '编辑'"
        @click="isEdit = !isEdit"
      />
      <input class="btn" type="button" value="设置" @click="option" />
      <input class="btn" type="button" value="日志" @click="changelog" />
    </div>
    <div class="input-row" v-if="showCost || showGains">
      <input
        v-if="showGains"
        class="btn"
        :class="allGains[0] >= 0 ? 'btn-up' : 'btn-down'"
        type="button"
        :value="
          '日盈亏：' +
            parseFloat(allGains[0]).toLocaleString('zh', {
              minimumFractionDigits: 2,
            }) +
            (isNaN(allGains[1]) ? '' : '（' + allGains[1] + '%）')
        "
      />
      <input
        v-if="showCost"
        class="btn"
        :class="allCostGains[0] >= 0 ? 'btn-up' : 'btn-down'"
        type="button"
        :value="
          '持仓盈亏：' +
            parseFloat(allCostGains[0]).toLocaleString('zh', {
              minimumFractionDigits: 2,
            }) +
            (isNaN(allCostGains[1]) ? '' : '（' + allCostGains[1] + '%）')
        "
      />
    </div>
    <div
      class="refresh"
      :class="{ isRefresh: isRefresh }"
      title="手动刷新数据"
      @click="refresh"
    >
      <i class="el-icon-refresh"></i>
    </div>
    <market
      :darkMode="darkMode"
      @close="closeCharts"
      ref="marketShadow"
    ></market>
    <ind-detail @close="closeCharts" :darkMode="darkMode" ref="indDetail">
    </ind-detail>
    <ind-detail @close="closeCharts" :darkMode="darkMode" ref="stockDetailChart">
    </ind-detail>
    <change-log
      @close="closeChangelog"
      :darkMode="darkMode"
      ref="changelog"
      :top="30"
    ></change-log>
  </div>
</template>

<script>
const { version } = require("../../package.json");
import indDetail from "../common/indDetail";
import changeLog from "../common/changeLog";
import market from "../common/market";

let timeout = null;
function debounce(fn, wait = 700) {
  if (timeout !== null) clearTimeout(timeout);
  timeout = setTimeout(fn, wait);
}

export default {
  components: {
    indDetail,
    changeLog,
    market,
  },
  data() {
    return {
      isEdit: false,
      stockcode: "",
      isAdd: false,
      indFundData: [],
      isLiveUpdate: false,
      isDuringDate: false,
      RealtimeStockcode: null,
      RealtimeIndcode: null,
      dataList: [],
      dataListDft: [],
      myVar: null,
      myVar1: null,
      showGains: false,
      showAmount: false,
      showCost: false,
      showCostRate: false,
      stockListM: [],
      sortType: {
        changePercent: "none",
        amount: "none",
        dayGains: "none",
        costGains: "none",
        costGainsRate: "none",
      },
      sortTypeObj: {
        name: null,
        value: null,
      },
      searchOptions: [],
      value: [],
      list: [],
      loading: false,
      dragging: null,
      showAddSeciInput: false,
      seciList: ["1.000001", "1.000300", "0.399001", "0.399006"],
      allSeciList: [
        { value: "1.000001", label: "上证指数" },
        { value: "1.000300", label: "沪深300" },
        { value: "0.399001", label: "深证成指" },
        { value: "1.000688", label: "科创50" },
        { value: "0.399006", label: "创业板指" },
        { value: "0.399005", label: "中小板指" },
        { value: "100.HSI", label: "恒生指数" },
        { value: "100.DJIA", label: "道琼斯" },
        { value: "100.NDX", label: "纳斯达克" },
        { value: "100.SPX", label: "标普500" },
      ],
      sltSeci: "",
      darkMode: false,
      normalFontSize: false,
      detailShadow: false,
      changelogShadow: false,
      sltStock: {},
      localVersion: version,
      BadgeContent: 1,
      showBadge: 1,
      userId: null,
      loadingInd: false,
      loadingList: true,
      isGetStorage: false,
      zoom: { zoom: 1 },
      grayscale: {},
      grayscaleValue: 0,
      opacity: {},
      opacityValue: 0,
      isRefresh: false,
      marketShadow: false,
    };
  },
  mounted() {
    setTimeout(() => {
      let aa = window.screen.width;
      let bb = this.$refs.app.clientWidth;
      if (aa < bb) {
        this.zoom = { zoom: aa / bb };
      }
    }, 10);
    this.init();
  },
  computed: {
    allGains() {
      let allGains = 0;
      let allAmount = 0;
      this.dataList.forEach((val) => {
        allGains += parseFloat(val.dayGains);
        allAmount += parseFloat(val.amount);
      });
      allGains = allGains.toFixed(2);
      let allGainsRate = ((allGains * 100) / allAmount).toFixed(2);
      return [allGains, allGainsRate];
    },
    allCostGains() {
      let allCostGains = 0;
      let allAmount = 0;
      this.dataList.forEach((val) => {
        allCostGains += parseFloat(val.costGains);
        allAmount += parseFloat(val.amount);
      });
      allCostGains = allCostGains.toFixed(2);
      let allCostGainsRate = (
        (allCostGains * 100) /
        (allAmount - allCostGains)
      ).toFixed(2);
      return [allCostGains, allCostGainsRate];
    },
    containerClass() {
      let className = "";
      if (this.normalFontSize) className += "normalFontSize ";
      if (this.darkMode) className += "darkMode ";
      if (this.changelogShadow) {
        className += "changelog-container";
      } else if (this.detailShadow) {
        className += "detail-container";
      } else if (this.isEdit) {
        className += "more-width";
      } else {
        let tablist = [this.showAmount, this.showGains, this.showCost, this.showCostRate, true];
        let num = 0;
        tablist.forEach((val) => { if (val) num++; });
        className += "num-width-" + num;
      }
      return className;
    },
    userSeciList() {
      return this.allSeciList.filter((val) => this.seciList.indexOf(val.value) == -1);
    },
    tableHeight() {
      return this.isEdit ? "table-more-height" : "";
    },
    drag() {
      return this.isEdit ? "table-drag" : "";
    },
  },
  watch: {
    isEdit(val) {
      if (val) {
        clearInterval(this.myVar);
        clearInterval(this.myVar1);
        this.dataList = [...this.dataListDft];
        for (const key in this.sortType) {
          if (this.sortType.hasOwnProperty(key)) this.sortType[key] = "none";
        }
      } else {
        this.checkInterval();
      }
    },
  },
  methods: {
    limitClass(el) {
      if (!el.limitUp || !el.limitDown) return '';
      if (el.price >= el.limitUp) return 'limit-up-row';
      if (el.price <= el.limitDown) return 'limit-down-row';
      return '';
    },
    refresh() {
      this.init();
      this.isRefresh = true;
      setTimeout(() => { this.isRefresh = false; }, 1500);
    },
    formatTooltip(val) { return val + "%"; },
    changeGrayscaleValue(val) {
      this.grayscale = { filter: "grayscale(" + val / 100 + ")" };
      chrome.storage.sync.set({ grayscaleValue: this.grayscaleValue });
    },
    changeOpacityValue(val) {
      this.opacity = { opacity: 1 - val / 100 };
      chrome.storage.sync.set({ opacityValue: this.opacityValue });
    },
    init() {
      chrome.storage.sync.get(
        [
          "RealtimeStockcode", "RealtimeIndcode", "stockListM",
          "showAmount", "showGains", "seciList", "darkMode",
          "normalFontSize", "isLiveUpdate", "showCost", "showCostRate",
          "version", "showBadge", "BadgeContent", "userId",
          "grayscaleValue", "opacityValue", "sortTypeObj",
        ],
        (res) => {
          this.stockListM = res.stockListM ? res.stockListM : [];
          if (res.userId) {
            this.userId = res.userId;
          } else {
            this.userId = this.getGuid();
            chrome.storage.sync.set({ userId: this.userId });
          }
          this.darkMode = res.darkMode || false;
          this.normalFontSize = res.normalFontSize || false;
          this.seciList = res.seciList || this.seciList;
          this.showAmount = res.showAmount || false;
          this.showGains = res.showGains || false;
          this.RealtimeStockcode = res.RealtimeStockcode;
          this.RealtimeIndcode = res.RealtimeIndcode;
          this.isLiveUpdate = res.isLiveUpdate || false;
          this.showCost = res.showCost || false;
          this.showCostRate = res.showCostRate || false;
          this.BadgeContent = res.BadgeContent || 1;
          this.showBadge = res.showBadge || 1;
          this.grayscaleValue = res.grayscaleValue || 0;
          this.opacityValue = res.opacityValue || 0;
          this.sortTypeObj = res.sortTypeObj || {};

          if (this.seciList.length > 0) this.loadingInd = true;

          this.grayscale = { filter: "grayscale(" + this.grayscaleValue / 100 + ")" };
          this.opacity = { opacity: 1 - this.opacityValue / 100 };
          this.isGetStorage = true;
          this.getIndFundData();
          this.getData();
          this.checkInterval(true);

          let ver = res.version || "0.0.0";
          if (ver != this.localVersion) this.changelog();
        }
      );
    },
    getGuid() {
      return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function(c) {
        var r = (Math.random() * 16) | 0, v = c == "x" ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
    },
    indDetail(val) {
      this.detailShadow = true;
      this.$refs.indDetail.init(val);
    },
    stockDetail(val) {
      this.detailShadow = true;
      this.$refs.stockDetailChart.init({
        f12: val.code, f13: val.market, f14: val.name,
        f2: val.price, f3: val.changePercent, f4: val.change,
      });
    },
    closeCharts() { this.detailShadow = false; },
    market() {
      this.detailShadow = true;
      this.$refs.marketShadow.init();
    },
    checkInterval(isFirst) {
      clearInterval(this.myVar);
      clearInterval(this.myVar1);
      chrome.runtime.sendMessage({ type: "DuringDate" }, (response) => {
        this.isDuringDate = response.farewell;
        if (this.isLiveUpdate && this.isDuringDate) {
          if (!isFirst) { this.getIndFundData(); this.getData(); }
          this.myVar = setInterval(() => { this.getIndFundData(); }, 5 * 1000);
          this.myVar1 = setInterval(() => { this.getData(); }, 10 * 1000);
        } else {
          clearInterval(this.myVar);
          clearInterval(this.myVar1);
        }
      });
    },
    selectChange() { this.searchOptions = []; },
    remoteMethod(query) {
      if (query !== "") {
        this.loading = true;
        let url =
          "https://searchapi.eastmoney.com/api/Info/Search?appid=el1902262&type=14&token=CCSDCZSDCXYMYZYYSYYXSMDDSMDHHDJT&and14=MultiMatch/Name,Code,PinYin/" +
          encodeURIComponent(query) +
          "/true&returnfields14=Name,Code,PinYin,MarketType,JYS,MktNum,SecurityType,SecurityTypeName,Classify&pageIndex14=1&pageSize14=20&_=" +
          new Date().getTime();
        this.$axios.get(url).then((res) => {
          let results = res.data && res.data.Data ? res.data.Data : [];
          this.searchOptions = results.filter((val) => {
            return val.Classify === 'AStock' || val.Classify === 'HK';
          }).filter((val) => {
            return !this.stockListM.some((item) => item.code == val.Code && item.market == parseInt(val.MktNum));
          }).map((val) => {
            let market = parseInt(val.MktNum);
            let tag = val.Classify === 'HK' ? ' [港]' : '';
            return { value: market + "." + val.Code, code: val.Code, label: val.Name + tag, market: market };
          });
          this.loading = false;
        }).catch(() => { this.loading = false; });
      } else {
        this.searchOptions = [];
      }
    },
    option() { chrome.tabs.create({ url: "/options/options.html" }); },
    changelog() {
      this.changelogShadow = true;
      this.$refs.changelog.init();
    },
    closeChangelog() {
      this.changelogShadow = false;
      chrome.storage.sync.set({ version: this.localVersion });
    },
    sortList(type) {
      for (const key in this.sortType) {
        if (this.sortType.hasOwnProperty(key) && key != type) this.sortType[key] = "none";
      }
      this.sortType[type] = this.sortType[type] == "desc" ? "asc" : this.sortType[type] == "asc" ? "none" : "desc";
      if (this.sortType[type] == "none") {
        this.dataList = [...this.dataListDft];
      } else {
        this.dataList = this.dataList.sort(this.compare(type, this.sortType[type]));
      }
      this.sortTypeObj = { name: type, type: this.sortType[type] };
      chrome.storage.sync.set({ sortTypeObj: this.sortTypeObj });
    },
    compare(property, type) {
      return function(obj1, obj2) {
        var val1 = parseFloat(obj1[property]);
        var val2 = parseFloat(obj2[property]);
        return type == "asc" ? val1 - val2 : val2 - val1;
      };
    },
    changeDarkMode() { chrome.storage.sync.set({ darkMode: this.darkMode }); },
    changeLiveUpdate() {
      chrome.storage.sync.set({ isLiveUpdate: !this.isLiveUpdate }, () => {
        this.isLiveUpdate = !this.isLiveUpdate;
        this.checkInterval();
      });
    },
    saveSeci() {
      this.seciList.push(this.sltSeci);
      chrome.storage.sync.set({ seciList: this.seciList }, () => {
        this.sltSeci = "";
        this.getIndFundData();
      });
    },
    dltIndFund(ind) {
      this.seciList.splice(ind, 1);
      chrome.storage.sync.set({ seciList: this.seciList }, () => { this.getIndFundData(); });
    },
    getIndFundData() {
      let seciListStr = this.seciList.join(",");
      let url = "https://push2.eastmoney.com/api/qt/ulist.np/get?fltt=2&fields=f2,f3,f4,f12,f13,f14&secids=" + seciListStr + "&_=" + new Date().getTime();
      this.$axios.get(url).then((res) => {
        this.loadingInd = false;
        this.indFundData = res.data.data.diff;
      });
    },
    getData(type) {
      if (this.stockListM.length === 0) {
        this.loadingList = false;
        this.dataList = [];
        this.dataListDft = [];
        return;
      }
      let secids = this.stockListM.map((val) => val.market + "." + val.code).join(",");
      let url = "https://push2.eastmoney.com/api/qt/ulist.np/get?fltt=2&fields=f2,f3,f4,f5,f6,f7,f8,f9,f12,f13,f14,f15,f16,f17,f18,f20,f21,f23&secids=" + secids + "&_=" + new Date().getTime();
      this.$axios.get(url).then((res) => {
        this.loadingList = false;
        let data = res.data.data.diff;
        let dataList = [];

        data.forEach((val) => {
          let slt = this.stockListM.filter((item) => item.code == val.f12);
          let num = slt.length > 0 && slt[0].num ? slt[0].num : 0;
          let cost = slt.length > 0 && slt[0].cost ? slt[0].cost : 0;
          let market = val.f13;

          let item = {
            code: val.f12, market: market, secid: market + "." + val.f12,
            name: val.f14, price: val.f2, change: val.f4, changePercent: val.f3,
            open: val.f17, preClose: val.f18, high: val.f15, low: val.f16,
            volume: val.f5, turnoverRate: val.f8, pe: val.f9, pb: val.f23,
            marketCap: val.f20, circulationCap: val.f21,
            num: num, cost: cost, amount: 0, dayGains: 0, costGains: 0, costGainsRate: 0,
            updateTime: this.formatTime(),
            limitUp: (market === 0 || market === 1) && val.f18 ? (val.f18 * 1.1).toFixed(2) : null,
            limitDown: (market === 0 || market === 1) && val.f18 ? (val.f18 * 0.9).toFixed(2) : null,
          };
          item.amount = this.calculateAmount(item);
          item.dayGains = this.calculateDayGains(item);
          item.costGains = this.calculateCostGains(item);
          item.costGainsRate = this.calculateCostGainsRate(item);

          if (item.secid == this.RealtimeStockcode && this.showBadge == 1 && this.BadgeContent == 1) {
            chrome.runtime.sendMessage({ type: "refreshBadge", data: { gszzl: item.changePercent.toString(), gains: item.dayGains } });
          }
          dataList.push(item);
        });

        if (this.showBadge == 1 && this.BadgeContent == 2) {
          let totalGains = 0, totalAmount = 0;
          dataList.forEach((item) => { totalGains += parseFloat(item.dayGains); totalAmount += parseFloat(item.amount); });
          let textStr = totalAmount > 0 ? ((totalGains * 100) / totalAmount).toFixed(2) : "0";
          chrome.runtime.sendMessage({ type: "refreshBadgeStock", data: { textStr: textStr, sumNum: totalGains } });
        }

        this.dataListDft = [...dataList];
        if (type == "add") {
          this.dataList = dataList;
        } else if (this.sortTypeObj.type && this.sortTypeObj.type != "none") {
          this.sortType[this.sortTypeObj.name] = this.sortTypeObj.type;
          this.dataList = dataList.sort(this.compare(this.sortTypeObj.name, this.sortTypeObj.type));
        } else {
          this.dataList = dataList;
        }
      }).catch(() => { this.loadingList = false; });
    },
    formatTime() {
      let now = new Date();
      return String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    },
    changeNum(item) {
      debounce(() => {
        for (let stock of this.stockListM) {
          if (stock.code == item.code) stock.num = item.num;
        }
        chrome.storage.sync.set({ stockListM: this.stockListM }, () => {
          item.amount = this.calculateAmount(item);
          item.dayGains = this.calculateDayGains(item);
          item.costGains = this.calculateCostGains(item);
          chrome.runtime.sendMessage({ type: "refresh" });
        });
      });
    },
    changeCost(item) {
      debounce(() => {
        for (let stock of this.stockListM) {
          if (stock.code == item.code) stock.cost = item.cost;
        }
        chrome.storage.sync.set({ stockListM: this.stockListM }, () => {
          item.costGains = this.calculateCostGains(item);
          item.costGainsRate = this.calculateCostGainsRate(item);
        });
      });
    },
    calculateAmount(val) {
      let num = val.num ? val.num : 0;
      return (val.price * num).toFixed(2);
    },
    calculateDayGains(val) {
      let num = val.num ? val.num : 0;
      if (val.preClose && num > 0) return ((val.price - val.preClose) * num).toFixed(2);
      return "0.00";
    },
    calculateCostGains(val) {
      if (val.cost && val.num) return ((val.price - val.cost) * val.num).toFixed(2);
      return "0.00";
    },
    calculateCostGainsRate(val) {
      if (val.cost && val.cost != 0) return (((val.price - val.cost) / val.cost) * 100).toFixed(2);
      return "0.00";
    },
    save() {
      if (!this.stockcode || this.stockcode.length === 0) return;
      this.stockcode.forEach((secid) => {
        let parts = secid.split(".");
        let market = parseInt(parts[0]);
        let code = parts[1];
        if (!this.stockListM.some((item) => item.code === code)) {
          this.stockListM.push({ code: code, market: market, num: 0, cost: 0 });
        }
      });
      chrome.storage.sync.set({ stockListM: this.stockListM }, () => {
        this.stockcode = [];
        this.getData("add");
        chrome.runtime.sendMessage({ type: "refresh" });
      });
    },
    sltInd(val) {
      let code = val.f13 + "." + val.f12;
      if (code == this.RealtimeIndcode) {
        chrome.storage.sync.set({ RealtimeIndcode: null }, () => {
          this.RealtimeIndcode = null;
          chrome.runtime.sendMessage({ type: "endInterval" });
        });
      } else {
        chrome.storage.sync.set({ RealtimeIndcode: code }, () => {
          this.RealtimeIndcode = code;
          chrome.runtime.sendMessage({ type: "refresh" });
        });
      }
    },
    slt(secid) {
      if (secid == this.RealtimeStockcode) {
        chrome.storage.sync.set({ RealtimeStockcode: null }, () => {
          this.RealtimeStockcode = null;
          chrome.runtime.sendMessage({ type: "endInterval" });
        });
      } else {
        chrome.storage.sync.set({ RealtimeStockcode: secid }, () => {
          this.RealtimeStockcode = secid;
          chrome.runtime.sendMessage({ type: "refresh" });
        });
      }
    },
    dlt(code, secid) {
      this.stockListM = this.stockListM.filter((ele) => ele.code != code);
      if (secid == this.RealtimeStockcode) {
        chrome.storage.sync.set({ RealtimeStockcode: null }, () => {
          this.RealtimeStockcode = null;
          if (this.BadgeContent == 1) chrome.runtime.sendMessage({ type: "endInterval" });
        });
      }
      chrome.storage.sync.set({ stockListM: this.stockListM }, () => {
        this.dataList = this.dataList.filter((ele) => ele.code != code);
        this.dataListDft = this.dataListDft.filter((ele) => ele.code != code);
        if (this.BadgeContent == 2) chrome.runtime.sendMessage({ type: "refresh" });
      });
    },
    handleDragStart(e, item) { this.dragging = item; },
    handleDragOver(e) { e.dataTransfer.dropEffect = "move"; },
    handleDragEnd(e, item) {
      this.dragging = null;
      if (item.code) chrome.storage.sync.set({ stockListM: this.stockListM }, () => {});
      else if (item.f12) chrome.storage.sync.set({ seciList: this.seciList }, () => {});
    },
    handleDragEnter(e, item, index) {
      if (this.dragging && this.dragging.code && item.code) {
        e.dataTransfer.effectAllowed = "move";
        if (item.code === this.dragging.code) return;
        const newItems = [...this.stockListM];
        const src = newItems.findIndex((n) => n.code == this.dragging.code);
        const dst = newItems.findIndex((n) => n.code == item.code);
        newItems.splice(dst, 0, ...newItems.splice(src, 1));
        this.stockListM = newItems;
        const newDataItems = [...this.dataList];
        const dataSrc = newDataItems.findIndex((n) => n.code == this.dragging.code);
        const dataDst = newDataItems.findIndex((n) => n.code == item.code);
        newDataItems.splice(dataDst, 0, ...newDataItems.splice(dataSrc, 1));
        this.dataList = newDataItems;
      } else if (this.dragging && this.dragging.f12 && item.f12) {
        e.dataTransfer.effectAllowed = "move";
        if (item.f12 === this.dragging.f12) return;
        const newIndItems = [...this.seciList];
        const indSrc = newIndItems.findIndex((n) => n.split(".")[1] == this.dragging.f12);
        const indDst = newIndItems.findIndex((n) => n.split(".")[1] == item.f12);
        newIndItems.splice(indDst, 0, ...newIndItems.splice(indSrc, 1));
        this.seciList = newIndItems;
        const newIndDataItems = [...this.indFundData];
        const indDataSrc = newIndDataItems.findIndex((n) => n.f12 == this.dragging.f12);
        const indDataDst = newIndDataItems.findIndex((n) => n.f12 == item.f12);
        newIndDataItems.splice(indDataDst, 0, ...newIndDataItems.splice(indDataSrc, 1));
        this.indFundData = newIndDataItems;
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.container {
  min-width: 400px; min-height: 150px; overflow-y: auto;
  padding: 10px 7px; box-sizing: border-box; position: relative;
  font-size: 12px;
  font-family: "Helvetica Neue", Helvetica, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "微软雅黑", Arial, sans-serif;
}
.refresh { position: absolute; right: 10px; width: 18px; bottom: 12px; cursor: pointer; i { color: #409eff; font-size: 18px; font-weight: bold; } }
.refresh.isRefresh { animation: changDeg 1.5s linear 0s infinite; }
@keyframes changDeg { 0% { transform: rotate(0deg); } 100% { transform: rotate(-360deg); } }
.more-height { min-height: 450px; }
.more-width { min-width: 785px; }
.changelog-container { min-height: 575px; min-width: 550px; }
.table-more-height { min-height: 160px; }
.table-drag { cursor: move; }
.container {
  &.num-width-1 { min-width: 420px; } &.num-width-2 { min-width: 480px; }
  &.num-width-3 { min-width: 540px; } &.num-width-4 { min-width: 610px; }
  &.num-width-5 { min-width: 680px; }
}
.table-row { max-height: 425px; overflow-y: auto; }
table { margin: 0 auto; width: 100%; border-collapse: collapse; text-align: right; }
.align-left { text-align: left; } .center { text-align: center; }
table th { padding: 8px 6px; } table td { padding: 6px 6px 5px; }
.up { color: #f56c6c; font-weight: bold; } .down { color: #4eb61b; font-weight: bold; }
tbody tr:hover { background: #f5fafe; }
.limit-up-row { background: rgba(245, 108, 108, 0.08); }
.limit-down-row { background: rgba(78, 182, 27, 0.08); }
.btn { display: inline-block; line-height: 1; cursor: pointer; background: #fff; padding: 5px 6px; border-radius: 3px; font-size: 12px; color: #000000; margin: 0 3px; outline: none; border: 1px solid #dcdfe6; }
.btn.edit { padding: 2px 5px; margin: 0; } .btn.red { color: #f56c6c; }
.btn.num { width: 75px; padding: 3px 6px; }
.btn-up { color: #f56c6c; border-color: #f56c6c; font-weight: bold; }
.btn-down { color: #4eb61b; border-color: #4eb61b; font-weight: bold; }
.slt { color: #fff; background-color: #67c23a; border-color: #67c23a; }
.input-row { text-align: center; margin-top: 10px; }
.gear-input-row { display: flex; justify-content: center; align-items: center; .slider-title { font-size: 14px; margin: 0 5px 0 15px; } .slider { display: inline-block; width: 20%; } }
.tab-col { flex: 1; margin: 0 4px; text-align: center; h5 { margin: 4px 0; font-size: 12px; .dltBtn { margin-left: 3px; } } p { margin: 4px 0; } .addSeci { margin: 10px auto; width: 40px; height: 40px; cursor: pointer; line-height: 40px; border: 1px solid #dcdfe6; border-radius: 50%; } }
.indFund { cursor: pointer; }
.tab-row:after, .tab-row:before { display: table; content: ""; }
.tab-row:after { clear: both; }
.tab-row { padding: 6px 0; display: flex; margin: 0 -3px; }
.primary { color: #409eff; border-color: #409eff; }
.tips { font-size: 12px; margin: 0; color: #aaaaaa; line-height: 1.4; padding: 5px 15px; }
.fundName { max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: pointer; user-select: none; }
.fundName-noclick { max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fundName:hover { color: #409eff; }
.down-arrow { display: inline-block; position: relative; width: 8px; height: 0; }
.down-arrow::after { display: inline-block; content: " "; height: 6px; width: 6px; border-width: 0 1px 1px 0; border-color: #666; border-style: solid; transform-origin: center; transition: all 0.3s; position: absolute; right: 0; }
.down-arrow.desc::after { transform-origin: center; transform: rotate(45deg); top: -10px; }
.down-arrow.asc::after { transform-origin: center; transform: rotate(-135deg); top: -6px; }
.down-arrow.none { display: none; }
.pointer { cursor: pointer; user-select: none; }
.normalFontSize { min-width: 450px; font-size: 14px;
  &.num-width-1 { min-width: 500px; } &.num-width-2 { min-width: 580px; }
  &.num-width-3 { min-width: 630px; } &.num-width-4 { min-width: 690px; }
  &.num-width-5 { min-width: 750px; }
  .btn, .tips { font-size: 14px; } .tab-col { h5 { font-size: 14px; } }
}
.detail-container { min-height: 450px; min-width: 610px; }
// 暗色主题
.container.darkMode {
  color: rgba(#ffffff, 0.6); background-color: #121212;
  .refresh { color: rgba(#409eff, 0.6); }
  .btn { background-color: rgba(#ffffff, 0.16); color: rgba(#ffffff, 0.6); border: 1px solid rgba(#ffffff, 0.6); }
  .primary { border: 1px solid rgba(#409eff, 0.6); background-color: rgba(#409eff, 0.6); }
  ::v-deep .el-input__inner { background-color: rgba(#ffffff, 0.16); color: rgba(#ffffff, 0.6); }
  ::v-deep .el-select__input { color: rgba(#ffffff, 0.6); }
  ::v-deep tbody tr:hover { background-color: rgba(#ffffff, 0.12); }
  .slt { border: 1px solid rgba(#67c23a, 0.6); background-color: rgba(#67c23a, 0.6); }
  .btn.red { border: 1px solid rgba(#f56c6c, 0.6); background-color: rgba(#f56c6c, 0.6); }
  .btn-up { border: 1px solid rgba(#f56c6c, 0.6); background-color: rgba(#f56c6c, 0.6); }
  .btn-down { border: 1px solid rgba(#4eb61b, 0.6); background-color: rgba(#4eb61b, 0.6); }
  .tab-col { background-color: rgba(#ffffff, 0.09); border-radius: 5px; }
  table { background-color: rgba(#ffffff, 0.12); border-radius: 5px; }
  ::placeholder { color: rgba(#ffffff, 0.38); }
  ::v-deep .el-select .el-input.is-focus .el-input__inner { border-color: rgba(#409eff, 0.6); }
  ::v-deep .el-select .el-tag { background-color: rgba(#ffffff, 0.14); color: rgba(#ffffff, 0.6); }
  ::v-deep .el-select-dropdown { background-color: #383838; border: 1px solid rgba(#ffffff, 0.38);
    .popper__arrow::after { border-bottom-color: #383838; }
    .el-scrollbar { background-color: rgba(#ffffff, 0.16); }
    .el-select-dropdown__item { color: rgba(#ffffff, 0.6); }
    .el-select-dropdown__item.hover, .el-select-dropdown__item:hover { background-color: rgba(#ffffff, 0.08); }
    .el-select-dropdown__item.selected { color: rgba(#409eff, 0.6); background-color: rgba(#ffffff, 0.08); }
    .el-select-dropdown__item.selected::after { color: rgba(#409eff, 0.6); }
  }
  ::v-deep .el-switch__label.is-active { color: rgba(#409eff, 0.87); }
  ::v-deep .el-switch__label { color: rgba(#ffffff, 0.6); }
  .limit-up-row { background: rgba(245, 108, 108, 0.15); }
  .limit-down-row { background: rgba(78, 182, 27, 0.15); }
}
</style>
