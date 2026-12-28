# ImageBuilder 出图验收（SK-D840N，OpenWrt 6.18）

本页记录 SK-D840N 最终默认包的 ImageBuilder 归档和 Linux 端真实出图验收。
**ImageBuilder 的出图产物不是新的已刷镜像**。当前持久设备运行的是单独通过
SSH `sysupgrade` 刷入、普通 `reboot` 后复核的 world 构建镜像，实际安装 125 个
包（124 个可配置包加 `kernel` 包）；未接光纤，`/sys/class/net/pon/carrier`
为 `0`。ImageBuilder、镜像二进制和历史日志均未纳入本分支。

## 归档与内容

- 最终 ImageBuilder 归档**未提交到本分支**，仅保存在维护者本地。原文件名
  `openwrt-imagebuilder-zte-zx279133.Linux-x86_64.tar.zst`；大小
  **81,429,924 字节**，SHA-256
  **`3206cc8c532c06e913e5126c67096f79373fb41763882470d487b83e0b2ff1c1`**。
- 解包 tar 清单为 **4,199 项、239 个 `.apk`**。可选包仓库包含早先构建的可选
  包；D840N profile 的默认列表是 **25 项** `ZTE_ONU_COMMON_PACKAGES`，最终裸
  默认 manifest 为 125 行（3,647 字节）。归档含最终 `Image`、D840N DTB、
  `.targetinfo`/`.config`，以及 `zte-pon-tools`、`zte-core`、
  `kmod-zte-direct-ge`、`kmod-zte-npu-pon`、`kmod-zte-npu`、
  `kmod-gpio-button-hotplug`、`base-files`、`uhttpd`、`ubi-utils`、`nand-utils`、
  十个 ZTE 工具/UI 和最小官方 LuCI 等产物。它是 ImageBuilder 归档，不是固件
  镜像。
- 构建时在已验证的 OpenWrt main `6940081090f51d46b54afe50891fa724056656e4`
  的候选树上临时开启 `CONFIG_IB=y`（defconfig 后得到
  `CONFIG_IB_STANDALONE=y`）后编译 ImageBuilder，再恢复原配置；源码未因此改变。

## Linux 端无参数出图验收

在 Linux 新目录解包该 ImageBuilder 后，`make info` 退出码为 0，profile 为
`skyworth_sk-d840n`，其默认 Packages 为 25 项（包括十个 ZTE 工具/UI 和最小官方
LuCI/uhttpd）。**不带任何 `PACKAGES` 参数**直接执行：

```sh
make image PROFILE=skyworth_sk-d840n V=s
```

退出码为 **0**。该次出图产物的 manifest 为 3,647 字节／125 行，SHA-256
`7534d4e33d88daeeef5f1ab595cf4169ff8237ec7477774fec6a3b43d7752c6a`，与已刷
world manifest **逐字节相同**（含十个 ZTE 恢复项及 `kmod-zte-fnoffload`、
`kmod-nft-offload`、`kmod-nf-flow`、`kmod-zte-npu`；不含 i18n。本分支
不含 `luci-theme-design` 源码或相关中文翻译/主题脚本；
GRE/WireGuard/VXLAN/IPsec/XFRM 等旧可选默认也不在 manifest 中）。

Linux 端测试生成的 sysupgrade 为 11,079,944 字节，SHA-256
**`d30830e278226ecabed3f95f215473dd6f2746a2bf7e5bde432aebbc10bac12c`**；
它与已刷 world sysupgrade 的哈希不同，只是出图能力验证产物，未刷入设备，也
不属于主交付文件。ImageBuilder 标准流程不生成 initramfs。

## 已刷 world 产物与边界

- 当前已刷 world 镜像（仓库外留档，未提交）：
  `openwrt-zte-zx279133-skyworth_sk-d840n-initramfs.itb` 为 10,726,044 字节，
  SHA-256 `d835dc6e24c45eca5075bbfc0eb5dc606733d13245eaa9d9138000628526b3f1`；
  `openwrt-zte-zx279133-skyworth_sk-d840n-squashfs-sysupgrade.bin` 为
  11,079,944 字节，SHA-256
  `8e9a41db977e600a185be11d43d0ee764b914d14291e5b8c811288a7534afc0d`；
  manifest 为 3,647 字节／125 行、SHA-256
  `7534d4e33d88daeeef5f1ab595cf4169ff8237ec7477774fec6a3b43d7752c6a`。
- 默认使用 `DEVICE_TYPE:=router`、硬件基线及 25 项 profile 包；最终 manifest
  125 行（124 可配置包加 `kernel` 包）。`kmod-zte-fnoffload` 的 DEPENDS 仅为
  `@TARGET_zte +kmod-zte-npu +kmod-nf-flow +kmod-nft-offload`；`modinfo` 的设备
  依赖为 `nf_flow_table,npu`。GRE/WireGuard/VXLAN/IPsec/XFRM、IPIP/ip6tunnel/SIT/
  nf-nat6 及 crypto 闭包均非默认，源码仍可选。
- 刷入后 `uname` 为 6.18.68；`pon.main.mode=gpon`、`zte-pond` 自动启动；
  LuCI 登录页/Overview 仍正常；`zte-wan-ports` 已安装且服务无 `not found`。
  本轮以 SSH/HTTP 与普通重启验证；未接光纤，`carrier=0`，没有进行光纤承载或
  PON 数据面及运营商互通验收。

维护者的原始构建与出图审计记录不随本分支发布；上表是本分支文档记录的关键值。
