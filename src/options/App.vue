<template>
  <div id="app" class="container" :class="containerClass">
    <div>
      <ul class="setting-list">
        <li>
          <div class="list-title">
            角标展示设置
          </div>
          <div class="select-row">
            角标开关：
            <el-radio-group
              v-model="showBadge"
              @change="changeOption($event, 'showBadge', true)"
            >
              <el-radio border :label="1">打开角标</el-radio>
              <el-radio border :label="2">关闭角标</el-radio>
            </el-radio-group>
          </div>
          <div v-if="showBadge == 1" class="select-row">
            角标内容：
            <el-radio-group
              v-model="BadgeContent"
              @change="changeOption($event, 'BadgeContent', true)"
            >
              <el-radio border :label="1">单只股票</el-radio>
              <el-radio border :label="2">全部持仓</el-radio>
              <el-radio border :label="3">单个指数</el-radio>
            </el-radio-group>
          </div>
          <div v-if="showBadge == 1 && BadgeContent != 3" class="select-row">
            角标类型：
            <el-radio-group
              v-model="BadgeType"
              @change="changeOption($event, 'BadgeType', true)"
            >
              <el-radio border :label="1">涨跌幅</el-radio>
              <el-radio border :label="2">日盈亏</el-radio>
            </el-radio-group>
          </div>
          <p style="margin-top:5px">
            tips：若选择单只股票，请在编辑模式中使用特别关注功能选择一只股票；若要计算日盈亏，需要先在编辑中填写持仓股数。
          </p>
        </li>
        <li>
          <div class="list-title">
            主题与页面设置
          </div>
          <div class="select-row">
            <el-switch
              v-model="darkMode"
              @change="changeDarkMode"
              active-color="#484848"
              inactive-color="#13ce66"
              inactive-text="标准模式"
              active-text="暗色模式"
            >
            </el-switch>
          </div>
          <div class="select-row">
            <el-switch
              v-model="normalFontSize"
              @change="changeFontSize"
              inactive-text="迷你字号"
              active-text="标准字号"
            >
            </el-switch>
          </div>
        </li>

        <li>
          <div class="list-title">
            股票列表展示内容设置
          </div>
          <div class="select-row">
            <span>显示持仓市值</span>
            <el-switch
              v-model="showAmount"
              @change="changeOption($event, 'showAmount')"
            >
            </el-switch>
          </div>
          <div class="select-row">
            <span>显示日盈亏</span>
            <el-switch
              v-model="showGains"
              @change="changeOption($event, 'showGains')"
            >
            </el-switch>
          </div>
          <div class="select-row">
            <span>显示持仓盈亏</span>
            <el-switch
              v-model="showCost"
              @change="changeOption($event, 'showCost')"
            >
            </el-switch>
          </div>
          <div class="select-row">
            <span>显示收益率</span>
            <el-switch
              v-model="showCostRate"
              @change="changeOption($event, 'showCostRate')"
            >
            </el-switch>
          </div>
          <p>
            tips：在编辑模式中输入持仓股数可计算日盈亏，输入成本价可计算持仓盈亏和收益率。
          </p>
        </li>
        <li>
          <div class="list-title">
            配置信息导入与导出
          </div>
          <div style="padding:8px 0 10px">
            <input
              class="btn"
              type="button"
              value="导出配置文件"
              @click="exportConfig"
            />
            <a
              class="exportBtn"
              ref="configMsg"
              :href="configHref"
              download="自选股助手配置文件.json"
            ></a>
            <a href="javascript:;" class="uploadFile btn"
              >导入配置文件
              <input
                ref="importInput"
                type="file"
                accept="application/json"
                @change="importInput"
              />
            </a>
            <input
              class="btn"
              type="button"
              value="导入导出文本"
              @click="openConfigBox"
            />
          </div>
          <p>
            tips：插件本身支持跟随浏览器账号自动同步，若想手动备份可使用导入导出功能。
          </p>
        </li>
        <li>
          <div class="list-title">请作者喝杯咖啡</div>
          <p style="line-height:34px">
            如果你觉得此插件对你有所帮助，欢迎支持一下
            <input
              class="btn primary"
              type="button"
              title="φ(>ω<*)"
              value="点击打赏"
              @click="reward"
            />
          </p>
          <reward :top="50" ref="reward"></reward>
        </li>
        <li>
          <div class="list-title">
            节假日信息
            <button
              :disabled="disabled"
              @click="getHoliday"
              title="点击更新节假日信息"
              class="btn"
            >
              更新
            </button>
            <span class="loading" v-if="disabled">更新中。。。</span>
          </div>
          <p>
            <span v-if="holiday">
              当前节假日版本：v{{
                holiday.version
              }}&nbsp;&nbsp;&nbsp;&nbsp;最后节假日日期：{{ holiday.lastDate }}
            </span>
          </p>
          <p>
            tips：更新节假日信息，可以在节假日暂停刷新行情。
          </p>
        </li>
        <li>
          <div class="list-title">
            关于插件
          </div>
          <p style="line-height:34px">
            当前插件版本：v{{ version }}
            <input
              class="btn"
              type="button"
              value="更新日志"
              @click="changelog"
            />
          </p>
          <p style="line-height:20px; color:#999">
            基于开源项目 <a href="https://github.com/x2rr/funds" target="_blank">funds（自选基金助手）</a> 改造
          </p>
          <change-log
            @close="closeChangelog"
            :darkMode="darkMode"
            ref="changelog"
            :top="20"
          ></change-log>
          <config-box
            @success="successInput"
            :darkMode="darkMode"
            ref="configBox"
            :top="40"
          >
          </config-box>
        </li>
      </ul>
    </div>
  </div>
</template>

<script>
import reward from "../common/reward";
import changeLog from "../common/changeLog";
import configBox from "../common/configBox";
const { version } = require("../../package.json");
export default {
  components: {
    reward,
    changeLog,
    configBox,
  },
  data() {
    return {
      stockListM: null,
      userId: null,
      configHref: null,
      holiday: null,
      disabled: false,
      showAmount: false,
      showGains: false,
      showCost: false,
      showCostRate: false,
      darkMode: false,
      showBadge: 1,
      BadgeContent: 1,
      BadgeType: 1,
      changelogShadow: false,
      normalFontSize: false,
      version,
    };
  },
  mounted() {
    this.initOption();
  },
  watch: {},
  computed: {
    containerClass() {
      if (this.darkMode) {
        return "darkMode";
      }
    },
  },
  methods: {
    changelog() {
      this.changelogShadow = true;
      this.$refs.changelog.init();
    },
    closeChangelog() {
      this.changelogShadow = false;
    },
    changeOption(val, type, sendMessage) {
      chrome.storage.sync.set(
        {
          [type]: val,
        },
        () => {
          this[type] = val;
          if (sendMessage) {
            chrome.runtime.sendMessage({
              type: "refreshOption",
              data: { type: type, value: val },
            });
          }
        }
      );
    },
    initOption() {
      chrome.storage.sync.get(
        [
          "holiday",
          "showAmount",
          "showGains",
          "showCost",
          "showCostRate",
          "darkMode",
          "normalFontSize",
          "showBadge",
          "BadgeContent",
          "BadgeType",
          "userId",
          "stockListM",
        ],
        (res) => {
          this.showAmount = res.showAmount || false;
          this.showGains = res.showGains || false;

          if (res.holiday) {
            this.holiday = res.holiday;
          } else {
            this.getHoliday();
          }
          if (res.userId) {
            this.userId = res.userId;
          } else {
            this.userId = this.getGuid();
            chrome.storage.sync.set({
              userId: this.userId,
            });
          }
          this.stockListM = res.stockListM || [];
          this.showCost = res.showCost || false;
          this.showCostRate = res.showCostRate || false;
          this.darkMode = res.darkMode || false;
          this.normalFontSize = res.normalFontSize || false;
          this.showBadge = res.showBadge || 1;
          this.BadgeContent = res.BadgeContent || 1;
          this.BadgeType = res.BadgeType || 1;
        }
      );
    },
    getGuid() {
      return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function(c) {
        var r = (Math.random() * 16) | 0, v = c == "x" ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
    },
    exportConfig() {
      chrome.storage.sync.get(null, (res) => {
        delete res.holiday;
        this.configHref = "data:text/plain," + JSON.stringify(res);
        setTimeout(() => {
          this.$refs["configMsg"].click();
        }, 200);
      });
    },
    importInput(e) {
      let files = e.target.files;
      if (!files || !files.length) return;

      let reader = new FileReader();
      reader.onload = (event) => {
        try {
          let config = JSON.parse(event.target.result);
          chrome.storage.sync.set(config, (val) => {
            this.initOption();
            chrome.runtime.sendMessage({ type: "refresh" });
            this.$message({
              message: "导入配置成功！",
              type: "success",
              center: true,
            });
            this.$refs.importInput.value = null;
          });
        } catch (e) {
          this.$message({
            message: "导入失败！",
            type: "error",
            center: true,
          });
        }
      };
      reader.readAsText(files[0]);
    },
    successInput() {
      this.initOption();
      chrome.runtime.sendMessage({ type: "refresh" });
    },
    openConfigBox() {
      this.$refs.configBox.init();
    },
    getHoliday() {
      this.disabled = true;
      let url = "https://x2rr.github.io/funds/holiday.json";
      this.$axios.get(url).then((res) => {
        chrome.storage.sync.set(
          {
            holiday: res.data,
          },
          () => {
            this.holiday = res.data;
            chrome.runtime.sendMessage({
              type: "refreshHoliday",
              data: res.data,
            });
            this.disabled = false;
          }
        );
      });
    },
    reward(data) {
      this.$refs.reward.init();
    },
    changeDarkMode() {
      chrome.storage.sync.set({
        darkMode: this.darkMode,
      });
    },
    changeFontSize() {
      chrome.storage.sync.set({
        normalFontSize: this.normalFontSize,
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.container {
  min-width: 630px;
  min-height: 520px;
  text-align: center;
  padding: 15px 0;
  font-size: 13px;
  font-family: "Helvetica Neue", Helvetica, "PingFang SC", "Hiragino Sans GB",
    "Microsoft YaHei", "微软雅黑", Arial, sans-serif;
}

.setting-list {
  width: 600px;
  margin: 0 auto;
  text-align: left;
  padding: 0 10px 10px;
  border-radius: 8px;
}

.setting-list li {
  list-style: none;
  font-size: 16px;
  border-bottom: 1px solid #dddddd;
  padding: 10px 0;
}

.setting-list li p {
  margin: 0;
  font-size: 14px;
  color: #999999;
}

.list-title {
  min-height: 34px;
  line-height: 34px;
  font-weight: bold;
}

.select-row {
  line-height: 35px;
  padding-left: 20px;
  & > span {
    display: inline-block;
    width: 120px;
    margin-right: 3px;
    text-align: right;
  }
  input,
  label {
    cursor: pointer;
  }

  .el-radio {
    margin-right: 0;
  }
}

.btn {
  display: inline-block;
  line-height: 1;
  cursor: pointer;
  background: #fff;
  padding: 6px 8px;
  border-radius: 3px;
  font-size: 14px;
  color: #000000;
  margin: 0 5px;
  outline: none;
  border: 1px solid #dcdfe6;
}

.exportBtn {
  visibility: hidden;
}

.uploadFile {
  text-decoration: none;
  display: inline-flex;
  position: relative;
  overflow: hidden;
}

.uploadFile input {
  position: absolute;
  font-size: 100px;
  cursor: pointer;
  right: 0;
  top: 0;
  opacity: 0;
}

.btn[disabled] {
  color: #aaaaaa;
}

.tips {
  font-size: 12px;
  margin: 0;
  color: #aaaaaa;
  line-height: 1.4;
  padding: 5px 15px;
}
.primary {
  color: #409eff;
  border-color: #409eff;
}

//暗黑主题
.container.darkMode {
  color: rgba(#ffffff, 0.6);
  background-color: #121212;
  .btn {
    background-color: rgba(#ffffff, 0.16);
    color: rgba(#ffffff, 0.6);
    border: 1px solid rgba(#ffffff, 0.6);
  }
  .primary {
    border: 1px solid rgba(#409eff, 0.6);
    background-color: rgba(#409eff, 0.6);
  }

  .setting-list {
    background-color: rgba(#ffffff, 0.11);
  }

  .setting-list li {
    border-bottom: 1px solid rgba(#ffffff, 0.38);
  }

  ::v-deep .el-switch__label.is-active {
    color: rgba(#409eff, 0.87);
  }
  ::v-deep .el-switch__label {
    color: rgba(#ffffff, 0.6);
  }

  ::v-deep .el-switch.is-checked .el-switch__core {
    border: 1px solid rgba(#409eff, 0.6);
    background-color: rgba(#409eff, 0.6);
  }

  ::v-deep .el-radio__input.is-checked + .el-radio__label {
    color: rgba(#409eff, 0.87);
  }
  ::v-deep .el-radio__input.is-checked .el-radio__inner {
    background-color: rgba(#409eff, 0.6);
    border: 1px solid rgba(#409eff, 0.6);
  }
  ::v-deep .el-radio.is-bordered.is-checked {
    border: 1px solid rgba(#409eff, 0.6);
  }
  ::v-deep .el-radio.is-bordered {
    border: 1px solid rgba(#ffffff, 0.6);
  }
  ::v-deep .el-radio {
    color: rgba(#ffffff, 0.6);
  }
}
</style>
