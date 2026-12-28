# ImageBuilder 出图验收（SK-D840N，OpenWrt 6.18）

本页记录第 78 轮 SK-D840N 最终默认包的 ImageBuilder 归档和 Linux 端真实出图
验收。第 78 轮在 OpenWrt `00b7606518cb73f4d8a68eec047efce71434f0d8` 基线和
验证源码树 `9b4dff06aa65e57c927ee705a6136a3dc5a1355e` 上完成真实 world 构建与 IB
出图；Linux 仍为 6.18.68。**ImageBuilder 的出图产物不是已刷镜像，本轮也没有
刷入任何镜像**；此前轮 75 的设备记录保留为历史，未在本轮重新测试。未接光纤，
`/sys/class/net/pon/carrier` 的既有边界为 `0`。二进制和历史日志未纳入本分支。

本分支不包含 `luci-theme-design` 源码、`99-zx279133-theme` 默认脚本、`zh_Hans`
中文翻译源、`luci-i18n-*` token，也不在 `98-sr1010-defaults` 强制 `zh_cn`
语言或选择 Design 主题；这些均不在第 78 轮 D840N 的 125 包 manifest 中。

## 归档与内容

- 第 78 轮 ImageBuilder 归档**未提交到本分支**，仅保存在维护者本地。原文件名
  `openwrt-imagebuilder-zte-zx279133.Linux-x86_64.tar.zst`；大小
  **81,547,583 字节**，SHA-256
  **`2e7c2d15d67e49c7e952f665262f1e197d39537612bd7d017fce5a5bf0be8f25`**。
- 解包 tar 清单为 **4,199 项、239 个 `.apk`**。可选包仓库包含早先构建的可选
  包；D840N profile 的默认列表是 **25 项** `ZTE_ONU_COMMON_PACKAGES`，最终裸
  默认 manifest 为 125 行（3,650 字节）。归档含最终 `Image`、D840N DTB、
  `.targetinfo`/`.config`，以及 `zte-pon-tools`、`zte-core`、
  `kmod-zte-direct-ge`、`kmod-zte-npu-pon`、`kmod-zte-npu`、
  `kmod-gpio-button-hotplug`、`base-files`、`uhttpd`、`ubi-utils`、`nand-utils`、
  十个 ZTE 工具/UI 和最小官方 LuCI 等产物。它是 ImageBuilder 归档，不是固件
  镜像。
- 构建时在 `00b760…` 候选树上临时开启 `CONFIG_IB=y`（defconfig 后得到
  `CONFIG_IB_STANDALONE=y`）后编译 ImageBuilder，再恢复原配置；源码未因此
  改变。构建日期为 2026-12-28。

## Linux 端无参数出图验收

在 Linux 新目录解包该 ImageBuilder 后，`make info` 退出码为 0，profile 为
`skyworth_sk-d840n`，其默认 Packages 为 25 项（包括十个 ZTE 工具/UI 和最小官方
LuCI/uhttpd）。**不带任何 `PACKAGES` 参数**直接执行：

```sh
make image PROFILE=skyworth_sk-d840n V=s
```

退出码为 **0**。该次出图产物的 manifest 为 3,650 字节／125 行，SHA-256
`3af52e13838ece79af579e6779f817114b51cece726189ee07ea4f8bd1d19a93`，与第 78
轮 world manifest **逐字节相同**（含十个 ZTE 恢复项及 `kmod-zte-fnoffload`、
`kmod-nft-offload`、`kmod-nf-flow`、`kmod-zte-npu`；不含 i18n。
`luci-theme-design` 不在本分支源码树，也不是可选主题；
GRE/WireGuard/VXLAN/IPsec/XFRM 等仍不在默认中）。

Linux 端测试生成的 sysupgrade 为 11,120,912 字节，SHA-256
**`e3684482740e57cd2d3ce70adb744d6d9420a3bedaac0ca78707f2b93dde2baa`**；
它与 world sysupgrade 的哈希不同，只是出图能力验证产物，未刷入设备，也不属于
主交付文件。IB 出图的 rootfs.cpio.gz 为 5,112,488 字节，SHA-256
`7c2a8066947eb9b1128bf11c732ab6ddb61253355c5410babf7361f9f8df9b42`；
ImageBuilder 标准流程不生成 initramfs。

## 第 78 轮实测 world 产物与边界

- 构建自 `9b4dff06aa65e57c927ee705a6136a3dc5a1355e`（base `00b760…`）；
  `target/linux/prepare`、`target/linux/compile`（新增 `REALTEK_PHY_HWMON` 提示
  经标准 Kbuild olddefconfig 后）与 `make -j4 world V=s` 均成功。world 产物
  （仓库外留档，未提交）：
  - `openwrt-zte-zx279133-skyworth_sk-d840n-initramfs.itb` 为 10,763,940 字节，
    SHA-256 `0bfd59141afef100391feac76a90cc7157c481e0a877c3d73676289bc8ea8c50`；
  - `openwrt-zte-zx279133-skyworth_sk-d840n-squashfs-sysupgrade.bin` 为
    11,120,912 字节，SHA-256
    `345a5716e36cc82533e4201714bd1e75b0d6b18974762ee3f69871e9a212a28f`；
  - manifest 为 3,650 字节／125 行，SHA-256
    `3af52e13838ece79af579e6779f817114b51cece726189ee07ea4f8bd1d19a93`。
- 默认使用 `DEVICE_TYPE:=router`、硬件基线及 25 项 profile 包；最终 manifest
  125 行（124 可配置包加 `kernel` 包）。`kmod-zte-fnoffload` 的 DEPENDS 仅为
  `@TARGET_zte +kmod-zte-npu +kmod-nf-flow +kmod-nft-offload`。GRE/WireGuard/
  VXLAN/IPsec/XFRM、IPIP/ip6tunnel/SIT/nf-nat6 及 crypto 闭包均非默认，源码仍
  可选。第 78 轮是构建验证，不是设备刷入验收。

维护者的原始构建与出图审计记录不随本分支发布；上表是本分支文档记录的关键值。
