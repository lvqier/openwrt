# SK-D840N OpenWrt 6.18 BSP

本分支 `sk-d840n/main` 是 **Skyworth SK-D840N（ZTE ZX279133）** 的 OpenWrt main
BSP 移植与验证交付。源码 overlay 直接位于本 fork 仓库根：

- `target/linux/zte/`
- `package/kernel/linux/modules/zte.mk`
- `package/zte/`
- `package/emortal/`

本分支的 OpenWrt 树以已验证的
**`00b7606518cb73f4d8a68eec047efce71434f0d8`** 为基线（Linux 仍为
6.18.68）；fork 的 `main` 也在该提交。它是把原
`b3bbdd69ff3f9d1de95e8ab4d20d217a054fbe67` 评审快照应用到 ZWRT `next`
`770b9f0ccf82e83901a3110f8c9611e4d631b44c`（2026-12-28）的 **D840N 相关
rebase**：只采用与该板相关的上游改动，未导入其它板、Wi-Fi、zmesh 或 IPTV
内容。验证构建对应的整理后源码树为 `9b4dff06aa65e57c927ee705a6136a3dc5a1355e`，在 `00b760` 之上有
29 个提交；包含最后 `d840n/` 文档提交后，发布分支共 **30 个提交**。构建、来源与验收说明都在
`d840n/`；它不是可单独启动的固件，镜像、feed 全量源码、厂商微码和校准数据
均不在本分支。

## 交付计数与 overlay

本分支的 overlay 新增 **273 个普通文件，13,713,620 字节**（无符号链接）；加上
`d840n/` 的六个交付文档，合计相对 upstream 基线新增 279 个文件、13,752,954 字节：

- `target/linux/zte/`：159 文件，11,480,682 字节。完整目标与 D840N 板级源码。
  `Makefile` 选择 `KERNEL_PATCHVER:=6.18`；保留 98 份 `patches-7.3/` 作为
  原始来源快照（其中 14 份已按下面的 D840N-relevant rebase 更新），活动队列
  `patches-6.18/` 只有 `1000-full-bsp-6.18.patch`、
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
- `package/zte/`：103 文件，2,212,264 字节。包括 `zte-core`、`zx-sec-ctl`、
  `zte-pon-tools`、`luci-app-zte-pon`、`luci-app-zte-sqm`、`npu-qos` 和
  `sqm-npu-policy` 的真实构建源码。
- `package/emortal/`：10 文件，13,594 字节（`autocore`、`cpufreq`）。
  `package/kernel/linux/modules/zte.mk`：7,080 字节。合计以上四类为
  273 文件、13,713,620 字节。
- 官方 feed 源码不在本分支；其固定提交、已暂存路径和目标位置见
  [FEEDS.lock.tsv](FEEDS.lock.tsv)。不包含构建工作目录、镜像或构建产物，也不
  包含需单独授权提供的 `package/firmware/zte/flies/zx279133-npu.bin`。

## 主题与中文本地化交付范围

本分支从初始交付起不包含 `luci-theme-design` 的源码包；`package/fxfall/luci-theme-design`
不存在，D840N 的 25 项 profile 和 125 包 manifest 也从未包含它。
`target/linux/zte/image/routers.mk` 的 SR1010 shared defaults 不含该主题或任何
`luci-i18n-*` token；不存在 `99-zx279133-theme` uci-default 脚本，
`98-sr1010-defaults` 也不强制 `luci.main.lang='zh_cn'`。两个 LuCI app 源码树
不携带 `po/zh_Hans` 中文翻译源（保留 SQM 的英文 `po/templates/zte-sqm.pot`）；
`pon-onus.mk` 不把额外 Design 主题当作可选项提供。默认仍为 124 个可配置包加
`kernel` 包（manifest 125 行）。

## 轮 78：ZWRT 770 与 00b760 的 D840N-relevant rebase

- ZWRT 来源链为 port snapshot
  `d8a351989e376e74d902a79430b51c3d828ba9c9` → reviewed snapshot
  `b3bbdd69ff3f9d1de95e8ab4d20d217a054fbe67` → ZWRT `next`
  `770b9f0ccf82e83901a3110f8c9611e4d631b44c`（2026-12-28 15:03:38 +0800）。
  本分支只做 **D840N-relevant rebase**，不把 ZWRT 其它板、Wi-Fi、zmesh 或 IPTV
  内容整体搬入。
- 相对 b3bb 的评审版本，770 更新了 14 个 `patches-7.3` 文件并带入两个共享
  base-files 修正；6.18 侧对 14 个更新 patch 涉及的 47 个源路径做三方重放，
  实际改变 14 个文件并折入 `1000-full-bsp-6.18.patch`（SHA-256
  `5b01f409a863f68c0910cef0fe6ed7761efa4aeeb28ffdf7ca011b3506d109b0`）；
  `1001`、`1002` 未改。`luci-app-zte-sqm`、`sqm-npu-policy`、`zte-pon-tools`
  和 `zte-core` 只取与 D840N 相关的更新。
- OpenWrt 基线为 00b760；branch 仍在 Linux **6.18.68**。验证构建对应的整理后
  源码树 `9b4dff06aa65e57c927ee705a6136a3dc5a1355e` 在 00b760 之上有 29 个提交（原移植/样式提交与四个
  staging 提交）；包含最后 `d840n/` 文档提交的发布 tip 为第 30 个提交。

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
不要把整体误称为 124 包。**不含任何中文 i18n 包**；`luci-theme-design` 不在
本分支源码树，既不在默认包集，也不是可选源。GRE、WireGuard、VXLAN、
IPsec/XFRM、IPIP/ip6tunnel/SIT/nf-nat6 及 crypto 闭包不在默认 manifest 中。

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

## 轮 78 真实构建验证与边界

2026-12-28 从验证构建对应的整理后源码树 `9b4dff06aa65e57c927ee705a6136a3dc5a1355e`（base
`00b760…`）完成了真实构建：`target/linux/prepare`、`target/linux/compile`
（对新增的 `REALTEK_PHY_HWMON` 提示使用标准 Kbuild olddefconfig 后）和
`make -j4 world V=s` 均退出 0，Linux 仍为 **6.18.68**。`version.buildinfo`
为 `r141+30-00b7606518`。这是构建/出图验证，**本轮没有刷入设备**；此前轮 75
的 SSH `sysupgrade`/重启记录保留为历史，未当作本轮的新验证。此前记录的
GPON 默认、LuCI 页面、`fnoffload`/`zte-wan-ports` 服务和无光纤
`carrier=0` 边界仍未在本轮重新测过；没有进行 PON 数据面或运营商互通验收。

第 78 轮实测 world 产物（仓库外留档，未提交二进制）：

| 产物 | 字节 | SHA-256 |
| --- | ---: | --- |
| `openwrt-zte-zx279133-skyworth_sk-d840n-initramfs.itb` | 10,763,940 | `0bfd59141afef100391feac76a90cc7157c481e0a877c3d73676289bc8ea8c50` |
| `openwrt-zte-zx279133-skyworth_sk-d840n-squashfs-sysupgrade.bin` | 11,120,912 | `345a5716e36cc82533e4201714bd1e75b0d6b18974762ee3f69871e9a212a28f` |
| `openwrt-zte-zx279133-skyworth_sk-d840n.manifest` | 3,650（125 行） | `3af52e13838ece79af579e6779f817114b51cece726189ee07ea4f8bd1d19a93` |

第 78 轮 ImageBuilder 归档 81,547,583 字节，SHA-256
`2e7c2d15d67e49c7e952f665262f1e197d39537612bd7d017fce5a5bf0be8f25`；
Linux 端 `make image PROFILE=skyworth_sk-d840n V=s`（无任何 `PACKAGES` 参数）
退出 0，生成 3,650 字节／125 行 manifest 且与上面的 world manifest 逐字节相同。
IB 生成的 sysupgrade 是 11,120,912 字节、
`e3684482740e57cd2d3ce70adb744d6d9420a3bedaac0ca78707f2b93dde2baa`，
**不是新的已刷镜像**；详见 [IMAGEBUILDER.md](IMAGEBUILDER.md)。IB/镜像二进制
均未纳入本分支。

## 构建与署名

从干净的官方 OpenWrt main 源树开始，按 [BUILD.md](BUILD.md) 复制本 fork 根的
overlay、获取固定 feed 并配置 `skyworth_sk-d840n`。还需要本机已获授权的私有
微码 `package/firmware/zte/flies/zx279133-npu.bin`（不在仓库且不由脚本下载）；
没有它不能完成对应内核构建。

本分支的 OpenWrt 6.18 port 由 **Qier LU** <lvqier@gmail.com> 和
**deepseek-flash**（DeepSeek model）完成；git author 为 Qier LU，`Co-authored-by`
只记 deepseek-flash。**原始实现 / 上游源码**是 ZWRT Project
<https://github.com/fxfall/ZWRT>，来源修订为
`Source-Commit: b3bbdd69ff3f9d1de95e8ab4d20d217a054fbe67`（评审版本／全量 BSP）、
`Source-Commit: d8a351989e376e74d902a79430b51c3d828ba9c9`（port/package 快照）
与 `Source-Commit: 770b9f0ccf82e83901a3110f8c9611e4d631b44c`（ZWRT `next`，
2026-12-28 的 D840N-relevant rebase 来源）。
ZWRT 没有直接参与这些提交，也不是本分支提交的 co-author。来源与许可说明见
[AUTHORS.md](AUTHORS.md) 和 [NOTICE](NOTICE)。本文件不是刷写或部署说明。
