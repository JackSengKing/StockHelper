<template>
  <div v-if="boxShadow" class="shadow" :class="darkMode ? 'darkMode' : ''">
    <div class="content-box">
      <h5>打新助手</h5>
      <div class="ipo-tabs">
        <button :class="activeTab === 'stock' ? 'active' : ''" @click="activeTab = 'stock'">新股申购</button>
        <button :class="activeTab === 'bond' ? 'active' : ''" @click="activeTab = 'bond'">新债申购</button>
      </div>

      <div class="ipo-content" v-loading="loading" :element-loading-background="darkMode ? 'rgba(0, 0, 0, 0.9)' : 'rgba(255, 255, 255, 0.9)'">
        <!-- 新股列表 -->
        <div v-if="activeTab === 'stock'">
          <div v-if="stockList.length === 0 && !loading" class="empty-tip">近期暂无新股申购</div>
          <table v-if="stockList.length > 0" class="ipo-table">
            <thead>
              <tr>
                <th class="align-left">名称</th>
                <th>代码</th>
                <th>发行价</th>
                <th>申购上限</th>
                <th>申购日期</th>
                <th>板块</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in stockList" :key="item.code" :class="isToday(item.applyDate) ? 'today-row' : ''">
                <td class="align-left name-cell">
                  <span class="today-tag" v-if="isToday(item.applyDate)">今</span>
                  {{ item.name }}
                </td>
                <td>{{ item.applyCode }}</td>
                <td>{{ item.price || '待定' }}</td>
                <td>{{ item.upperLimit }}</td>
                <td>{{ item.applyDateStr }}</td>
                <td><span class="market-tag" :class="item.marketClass">{{ item.market }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- 新债列表 -->
        <div v-if="activeTab === 'bond'">
          <div v-if="bondList.length === 0 && !loading" class="empty-tip">近期暂无新债申购</div>
          <table v-if="bondList.length > 0" class="ipo-table">
            <thead>
              <tr>
                <th class="align-left">转债名称</th>
                <th>申购代码</th>
                <th>正股</th>
                <th>评级</th>
                <th>规模(亿)</th>
                <th>申购日期</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in bondList" :key="item.code" :class="isToday(item.applyDate) ? 'today-row' : ''">
                <td class="align-left name-cell">
                  <span class="today-tag" v-if="isToday(item.applyDate)">今</span>
                  {{ item.name }}
                </td>
                <td>{{ item.applyCode }}</td>
                <td>{{ item.stockName }}</td>
                <td>{{ item.rating }}</td>
                <td>{{ item.scale }}</td>
                <td>{{ item.applyDateStr }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="tab-row">
        <input class="btn" type="button" value="返回列表" @click="close" />
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "ipoList",
  props: {
    darkMode: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      boxShadow: false,
      loading: false,
      activeTab: "stock",
      stockList: [],
      bondList: [],
      todayStr: "",
    };
  },
  methods: {
    init() {
      this.boxShadow = true;
      let now = new Date();
      this.todayStr = now.getFullYear() + "-" +
        String(now.getMonth() + 1).padStart(2, "0") + "-" +
        String(now.getDate()).padStart(2, "0");
      this.getStockIPO();
      this.getBondIPO();
    },
    close() {
      this.boxShadow = false;
      this.$emit("close", false);
    },
    isToday(dateStr) {
      return dateStr === this.todayStr;
    },
    formatDate(dateStr) {
      if (!dateStr) return "-";
      return dateStr.substring(5, 10);
    },
    getStockIPO() {
      this.loading = true;
      // 获取近 7 天内可申购的新股（含今天前后各几天）
      let now = new Date();
      let start = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
      let end = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      let startStr = start.getFullYear() + "-" + String(start.getMonth() + 1).padStart(2, "0") + "-" + String(start.getDate()).padStart(2, "0");
      let endStr = end.getFullYear() + "-" + String(end.getMonth() + 1).padStart(2, "0") + "-" + String(end.getDate()).padStart(2, "0");

      let url = "https://datacenter-web.eastmoney.com/api/data/v1/get?sortColumns=APPLY_DATE&sortTypes=-1&pageSize=50&pageNumber=1&reportName=RPTA_APP_IPOAPPLY&columns=ALL&filter=(APPLY_DATE>='" + startStr + " 00:00:00')(APPLY_DATE<='" + endStr + " 00:00:00')&client=WEB&_=" + new Date().getTime();

      this.$axios.get(url).then((res) => {
        this.loading = false;
        if (res.data.success && res.data.result && res.data.result.data) {
          this.stockList = res.data.result.data.map((item) => {
            let marketName = "";
            let marketClass = "";
            if (item.MARKET_TYPE === "科创板") { marketName = "科创"; marketClass = "tag-kcb"; }
            else if (item.IS_BEIJING === "1") { marketName = "北交"; marketClass = "tag-bjb"; }
            else if (item.MARKET && item.MARKET.indexOf("创业板") !== -1) { marketName = "创业"; marketClass = "tag-cyb"; }
            else { marketName = "主板"; marketClass = "tag-zb"; }

            let applyDateRaw = item.APPLY_DATE ? item.APPLY_DATE.substring(0, 10) : "";
            return {
              code: item.SECURITY_CODE,
              name: item.SECURITY_NAME_ABBR,
              applyCode: item.APPLY_CODE,
              price: item.ISSUE_PRICE,
              upperLimit: item.ONLINE_APPLY_UPPER ? (item.ONLINE_APPLY_UPPER / 1000).toFixed(1) + "万股" : "-",
              applyDate: applyDateRaw,
              applyDateStr: this.formatDate(applyDateRaw),
              market: marketName,
              marketClass: marketClass,
            };
          });
        } else {
          this.stockList = [];
        }
      }).catch(() => { this.loading = false; this.stockList = []; });
    },
    getBondIPO() {
      let now = new Date();
      let start = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
      let end = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      let startStr = start.getFullYear() + "-" + String(start.getMonth() + 1).padStart(2, "0") + "-" + String(start.getDate()).padStart(2, "0");
      let endStr = end.getFullYear() + "-" + String(end.getMonth() + 1).padStart(2, "0") + "-" + String(end.getDate()).padStart(2, "0");

      let url = "https://datacenter-web.eastmoney.com/api/data/v1/get?sortColumns=PUBLIC_START_DATE&sortTypes=-1&pageSize=50&pageNumber=1&reportName=RPT_BOND_CB_LIST&columns=ALL&filter=(PUBLIC_START_DATE>='" + startStr + " 00:00:00')(PUBLIC_START_DATE<='" + endStr + " 00:00:00')&client=WEB&_=" + new Date().getTime();

      this.$axios.get(url).then((res) => {
        if (res.data.success && res.data.result && res.data.result.data) {
          this.bondList = res.data.result.data.map((item) => {
            let applyDateRaw = item.PUBLIC_START_DATE ? item.PUBLIC_START_DATE.substring(0, 10) : "";
            let rating = item.RATING || "-";
            rating = rating.replace("sti", "").trim();
            return {
              code: item.SECURITY_CODE,
              name: item.SECURITY_NAME_ABBR,
              applyCode: item.CORRECODE,
              stockName: item.SECURITY_SHORT_NAME,
              rating: rating,
              scale: item.ACTUAL_ISSUE_SCALE || "-",
              applyDate: applyDateRaw,
              applyDateStr: this.formatDate(applyDateRaw),
            };
          });
        } else {
          this.bondList = [];
        }
      }).catch(() => { this.bondList = []; });
    },
  },
};
</script>

<style lang="scss" scoped>
.shadow {
  position: absolute;
  width: 100%;
  height: 100%;
  padding: 20px;
  z-index: 1001;
  box-sizing: border-box;
  top: 0;
  left: 0;
  background-color: rgba(0, 0, 0, 0.7);
}
.content-box {
  max-width: 620px;
  background: #ffffff;
  border-radius: 15px;
  padding: 0 10px 10px;
  margin: 0 auto;
  text-align: center;
  line-height: 1;
  position: relative;
  h5 { margin: 0; padding: 13px; font-size: 14px; }
}
.ipo-tabs {
  margin-bottom: 10px;
  button {
    padding: 6px 16px;
    margin: 0 4px;
    border: 1px solid #dcdfe6;
    background: #fff;
    border-radius: 4px;
    cursor: pointer;
    font-size: 13px;
    outline: none;
    &.active {
      color: #fff;
      background-color: #409eff;
      border-color: #409eff;
    }
  }
}
.ipo-content {
  min-height: 120px;
  max-height: 320px;
  overflow-y: auto;
}
.ipo-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  text-align: center;
  th { padding: 8px 4px; font-weight: bold; border-bottom: 1px solid #eee; }
  td { padding: 6px 4px; border-bottom: 1px solid #f5f5f5; }
}
.align-left { text-align: left; }
.name-cell { white-space: nowrap; }
.today-row { background-color: rgba(64, 158, 255, 0.06); }
.today-tag {
  display: inline-block;
  background: #409eff;
  color: #fff;
  font-size: 10px;
  width: 16px;
  height: 16px;
  line-height: 16px;
  text-align: center;
  border-radius: 3px;
  margin-right: 2px;
}
.market-tag {
  display: inline-block;
  font-size: 10px;
  padding: 1px 4px;
  border-radius: 3px;
  color: #fff;
}
.tag-kcb { background-color: #e6a23c; }
.tag-cyb { background-color: #409eff; }
.tag-zb { background-color: #909399; }
.tag-bjb { background-color: #67c23a; }
.empty-tip {
  padding: 40px 0;
  color: #999;
  font-size: 13px;
}
.tab-row { padding: 10px 0; }
.btn {
  display: inline-block;
  line-height: 1;
  cursor: pointer;
  background: #fff;
  padding: 5px 6px;
  border-radius: 3px;
  font-size: 12px;
  color: #000;
  margin: 0 5px;
  outline: none;
  border: 1px solid #dcdfe6;
}
// 暗色主题
.shadow.darkMode {
  .content-box { background-color: #373737; color: rgba(#ffffff, 0.6); }
  .btn { background-color: rgba(#ffffff, 0.16); color: rgba(#ffffff, 0.6); border: 1px solid rgba(#ffffff, 0.6); }
  .ipo-tabs button { background-color: rgba(#ffffff, 0.16); color: rgba(#ffffff, 0.6); border: 1px solid rgba(#ffffff, 0.38);
    &.active { background-color: rgba(#409eff, 0.6); border-color: rgba(#409eff, 0.6); }
  }
  .ipo-table th { border-bottom-color: rgba(#ffffff, 0.2); }
  .ipo-table td { border-bottom-color: rgba(#ffffff, 0.1); }
  .today-row { background-color: rgba(64, 158, 255, 0.12); }
}
</style>
