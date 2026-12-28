# SK-D840N OpenWrt 6.18 BSP

本分支 `sk-d840n/main` 是 **Skyworth SK-D840N（ZTE ZX279133）** 的 OpenWrt main
BSP 移植与验证交付。源码 overlay 直接位于本 fork 仓库根：

- `target/linux/zte/`
- `package/kernel/linux/modules/zte.mk`
- `package/zte/`
- `package/emortal/`

本分支的 OpenWrt 树以已验证的
**`6940081090f51d46b54afe50891fa724056656e4`** 为基线（Linux 6.18.68）。
fork 的 `main` 在该基线上另有后续提交，本分支**没有**把验证过的树 rebase 到
未经验证的新 base 上。构建、来源与验收说明都在 `d840n/`；它不是可单独启动的
固件，镜像、feed 全量源码、厂商微码和校准数据均不在本分支。

## 交付计数与 overlay

本分支的 overlay 新增 **267 个普通文件，13,449,476 字节**（无符号链接）；加上
`d840n/` 的六个交付文档，合计相对 upstream 基线新增 273 个文件、13,483,808 字节：

- `target/linux/zte/`：159 文件，11,431,750 字节。完整目标与 D840N 板级源码。
  `Makefile` 选择 `KERNEL_PATCHVER:=6.18`；保留 98 份 `patches-7.3/` 作为原始
  来源，活动队列 `patches-6.18/` 只有 `1000-full-bsp-6.18.patch`、
  `1001-tun-6.18-backpressure.patch` 和
  `1002-netfilter-ordered-workqueue-6.18.patch`。`zx279133/config-6.18` 是原
  `config-7.3` 种子的逐字节副本（SHA-256
  `8b1f79ee9ecf1050c5b7172a2658df03f3e53f0f9802d0815fcaf7f3da875007`）；
  olddefconfig 生成的结果不在本分支。
- `target/linux/zte/files/` 含 D840N DTS 的
  `zte,supported-pon-modes = "gpon", "xgpon";`，以及
  `zx279133/base-files/etc/uci-defaults/13_zte_pon_mode_d840n_gpon`（只在首次
  启动且 UCI 未显式设置模式时选择 `gpon`）。image 规则使用 `libdeflate-gzip`
  适配当前 OpenWrt main 的 image command。
- `package/zte/`：97 文件，1,997,052 字节。包括 `zte-core`、`zx-sec-ctl`、
  `zte-pon-tools`、`luci-app-zte-pon`、`luci-app-zte-sqm`、`npu-qos` 和
  `sqm-npu-policy` 的真实构建源码。
- `package/emortal/`：10 文件，13,594 字节（`autocore`、`cpufreq`）。
  `package/kernel/linux/modules/zte.mk`：7,080 字节。合计以上四类为
  267 文件、13,449,476 字节。
- 官方 feed 源码不在本分支；其固定提交、已暂存路径和目标位置见
  [FEEDS.lock.tsv](FEEDS.lock.tsv)。不包含构建工作目录、镜像或构建产物，也不
  包含需单独授权提供的 `package/firmware/zte/flies/zx279133-npu.bin`。

## 最终默认包集

最终 profile 使用 `DEVICE_TYPE:=router`（OpenWrt 官方 router 默认基线），
target 额外默认只有 `kmod-zte-npu`。`ZTE_ONU_COMMON_PACKAGES` 为 **25 项**：

- 基础硬件/系统：`kmod-gpio-button-hotplug`、`kmod-zte-direct-ge`、
  `kmod-zte-npu-pon`、`zte-pon-tools`、`ubi-utils`、`nand-utils`；
- 最小官方 LuCI/协议：`luci-base`、`luci-mod-admin-full`、
  `luci-theme-bootstrap`、`luci-app-firewall`、`luci-proto-ppp`、
  `luci-proto-ipv6`；
- 网页服务器：`uhttpd`、`uhttpd-mod-ucode`、`uhttpd-mod-ubus`；
- 十个 ZTE 工具/UI：`luci-app-zte-pon`、`luci-app-zte-sqm`、
  `luci-app-cpufreq`、`npu-qos`、`sqm-npu-policy`、`zte-client-limits`、
  `zte-wan-ports`、`autocore`、`cpufreq`、`zx-sec-ctl`。

最终 **实际安装 125 个包，即 124 个可配置包加 `kernel` 包，manifest 共 125 行**；
不要把整体误称为 124 包。**不含任何中文 i18n 包**；本分支没有
`luci-theme-design` 源码、`99-zx279133-theme` 主题默认脚本、`zh_Hans` 翻译源
或 `luci-i18n-*` 默认 token。GRE、WireGuard、VXLAN、IPsec/XFRM、IPIP/
ip6tunnel/SIT/nf-nat6 及 crypto 闭包不在默认 manifest 中。

`package/kernel/linux/modules/zte.mk` 的 `KernelPackage/zte-fnoffload` 的
DEPENDS 仅为 `@TARGET_zte +kmod-zte-npu +kmod-nf-flow +kmod-nft-offload`。
编译产物的 `modinfo` 为 `depends: nf_flow_table,npu`，已刷设备加载状态一致；
GRE/WireGuard/VXLAN/IPsec/XFRM 等协议模块并非硬依赖，仍保留为手工可选项。
`zte-wan-ports` 服务及 helper 已安装，重启后无 `not found`；未改驱动源码。

## 官方 feed 锁表

[FEEDS.lock.tsv](FEEDS.lock.tsv) 共 **43 行**，是构建所需 feed 源码的锁定清单：

- 官方 LuCI `https://git.openwrt.org/project/luci.git` 固定
  `28ad5ea43adf49915dfa33cd6c1722421c9addfc` 的 20 行；
- 官方 packages `https://git.openwrt.org/feed/packages.git` 固定
  `45ede6c392b15b23ff98e8e9d256b6e9836084aa` 的 22 行（在原有
  `cgi-io`、`luasrcdiet` 外，补齐此前已暂存的 `i2c-tools`、`mdio-tools`、
  `openssh`、`libpam`、`kmod-mdio-netlink`、八个 Python 包目录和七个 Python
  共享 helper）。
- 固定 fork `fxfall-luci`：`https://github.com/fxfall/luci.git` 的
  `f912581d5a20b29a852572510c97b9ea853e8d51`，复制
  `applications/luci-app-cpufreq` 到 `package/feeds/luci/applications/luci-app-cpufreq`
  （6 文件）。它不是官方 OpenWrt main feed，原 `luci` 行和提交未改。

新增官方 paths 中 `i2c-tools`、`mdio-tools`、`openssh-sftp-server`、`libpam`、
`kmod-mdio-netlink` 及 Python host 闭包均不在当前 124 个可配置默认包中，仅为
可选/此前候选源保留；新增项中只有 fxfall 的 `luci-app-cpufreq` 是默认包。
表中 GRE/WireGuard/XFRM 协议源也仅是可选。官方 feed 全量源码没有复制到此分支；
复制与校验步骤见 [BUILD.md](BUILD.md)。候选构建树另外使用的两个相对链接
`feeds/luci -> ../package/feeds/luci` 和
`package/feeds/packages/python -> lang/python` 也由 BUILD 的步骤恢复。

## 已完成验证与边界

本机已通过 SSH `sysupgrade` 刷入轮 75 最终 world 镜像并普通 `reboot`；当前设备
为持久 OpenWrt main / Linux 6.18.68（不是 RAM-only 系统）。实际 `apk list -I`
为 125 行；`uname` 为 6.18.68，LuCI 登录页/Overview 正常，
`pon.main.mode=gpon`、`zte-pond` 自动启动，`fnoffload` 加载依赖为
`nf_flow_table,npu`，`zte-wan-ports` 服务无 `not found`。未接光纤，
`/sys/class/net/pon/carrier` 为 `0`；没有进行光纤承载、PON 数据面或运营商
互通验收。公网暴露也未测试。构建本身不授权刷写设备或读取私有备份。

最终 world 产物（仓库外留档，未提交二进制）：

| 产物 | 字节 | SHA-256 |
| --- | ---: | --- |
| `openwrt-zte-zx279133-skyworth_sk-d840n-initramfs.itb` | 10,726,044 | `d835dc6e24c45eca5075bbfc0eb5dc606733d13245eaa9d9138000628526b3f1` |
| `openwrt-zte-zx279133-skyworth_sk-d840n-squashfs-sysupgrade.bin` | 11,079,944 | `8e9a41db977e600a185be11d43d0ee764b914d14291e5b8c811288a7534afc0d` |
| `openwrt-zte-zx279133-skyworth_sk-d840n.manifest` | 3,647（125 行） | `7534d4e33d88daeeef5f1ab595cf4169ff8237ec7477774fec6a3b43d7752c6a` |

最终 ImageBuilder 归档 81,429,924 字节，SHA-256
`3206cc8c532c06e913e5126c67096f79373fb41763882470d487b83e0b2ff1c1`；
Linux 端 `make image PROFILE=skyworth_sk-d840n V=s`（无任何 `PACKAGES` 参数）
退出 0，生成 125 行 manifest 且与已刷 world manifest 逐字节相同。IB 生成的
sysupgrade 是 `d30830e2…bac12c`，**不是新的已刷镜像**；详见
[IMAGEBUILDER.md](IMAGEBUILDER.md)。IB/镜像二进制均未纳入本分支。

## 构建与署名

从干净的官方 OpenWrt main 源树开始，按 [BUILD.md](BUILD.md) 复制本 fork 根的
overlay、获取固定 feed 并配置 `skyworth_sk-d840n`。还需要本机已获授权的私有
微码 `package/firmware/zte/flies/zx279133-npu.bin`（不在仓库且不由脚本下载）；
没有它不能完成对应内核构建。

本分支的 OpenWrt 6.18 port 由 **Qier LU** <lvqier@gmail.com> 和
**deepseek-flash**（DeepSeek model）完成；git author 为 Qier LU，`Co-authored-by`
只记 deepseek-flash。**原始实现 / 上游源码**是 ZWRT Project
<https://github.com/fxfall/ZWRT>，来源修订为
`Source-Commit: b3bbdd69ff3f9d1de95e8ab4d20d217a054fbe67`（评审版本／全量 BSP）
与 `Source-Commit: d8a351989e376e74d902a79430b51c3d828ba9c9`（port/package 快照）；
ZWRT 没有直接参与这些提交，也不是本分支提交的 co-author。来源与许可说明见
[AUTHORS.md](AUTHORS.md) 和 [NOTICE](NOTICE)。本文件不是刷写或部署说明。
