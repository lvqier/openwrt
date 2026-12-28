# 构建说明：SK-D840N OpenWrt 6.18 BSP

以下步骤在独立的 Linux x86_64 OpenWrt 构建机执行；不描述刷写、恢复或设备操作。
本文用 `$SRC` 指本 fork checkout 的**仓库根**（包含 `d840n/`、`target/` 和
`package/`），`$OPENWRT` 指另取的一份干净官方 OpenWrt main 源树；两者都应是
普通目录。最终验证基线的 Git commit 是
`00b7606518cb73f4d8a68eec047efce71434f0d8`，目标内核仍为 Linux 6.18.68。不要改
官方 `include/` 来绕过 gzip 适配；overlay 已在指定目标文件里完成六处适配。

## 1. 取得基线和准备输入

```sh
git clone https://git.openwrt.org/openwrt/openwrt.git "$OPENWRT"
git -C "$OPENWRT" checkout --detach 00b7606518cb73f4d8a68eec047efce71434f0d8
test "$(git -C "$OPENWRT" rev-parse HEAD)" = 00b7606518cb73f4d8a68eec047efce71434f0d8
```

按构建机的 OpenWrt 常规方式准备宿主依赖、构建用户和足够磁盘空间。还需要将
**已获授权提供**的私有微码放到 `$OPENWRT` 的
`package/firmware/zte/flies/zx279133-npu.bin`。微码不在本分支、未在此交付，也不
由构建脚本下载；目标内核配方在 prepare 阶段依赖该文件。没有它无法完成对应
内核构建；不要用空文件或其他来源代替。

## 2. 复制 overlay

本分支新增的 BSP overlay 共四个路径：`target/linux/zte/`、`package/zte/`、
`package/emortal/` 和 `package/kernel/linux/modules/zte.mk`。
把它们从 `$SRC` 复制到干净的官方树：

```sh
cp -a "$SRC/target/linux/zte" "$OPENWRT/target/linux/"
cp -a "$SRC/package/kernel/linux/modules/zte.mk" "$OPENWRT/package/kernel/linux/modules/zte.mk"
mkdir -p "$OPENWRT/package/zte" "$OPENWRT/package/emortal"
cp -a "$SRC/package/zte/." "$OPENWRT/package/zte/"
cp -a "$SRC/package/emortal/." "$OPENWRT/package/emortal/"
```

overlay 保留 98 份 `patches-7.3/` 快照，其中 14 份已按 ZWRT `next`
`770b9f0ccf82e83901a3110f8c9611e4d631b44c` 的 D840N-relevant rebase 更新；仅配置
`patches-6.18/{1000,1001,1002}-*.patch` 为活动队列。`config-6.18` 是原
`config-7.3` 的原始种子，不是已完成的 OpenWrt `.config`；下一步先补齐固定 feed
依赖，再选择 target/profile 并运行 defconfig。本分支不包含 `luci-theme-design`
源码包（`package/fxfall/luci-theme-design` 不存在）；`image/routers.mk` 的 SR1010
shared defaults 不含该主题或 `luci-i18n-*` token。也不存在会切换 Design 主题的
`99-zx279133-theme` uci-default 脚本；`98-sr1010-defaults` 不强制
`luci.main.lang='zh_cn'`。两个 LuCI app 源码树不带 `po/zh_Hans` 中文翻译源
（SQM 的英文 `po/templates/zte-sqm.pot` 保留）。

`target/linux/zte/Makefile` 使用 `DEVICE_TYPE:=router`（官方 OpenWrt router
默认基线），target 额外默认只有 `kmod-zte-npu`。D840N 的
`ZTE_ONU_COMMON_PACKAGES` 为 25 项，包括十个 ZTE 硬件工具/UI
（`luci-app-zte-pon`, `luci-app-zte-sqm`, `luci-app-cpufreq`, `npu-qos`,
`sqm-npu-policy`, `zte-client-limits`, `zte-wan-ports`, `autocore`, `cpufreq`,
`zx-sec-ctl`）以及基础 PON/NPU 驱动、存储工具和最小官方 LuCI/uhttpd。
最终实际安装 125 个包（124 个可配置包加 `kernel` 包，manifest 125 行），不是
124 个包；默认不含任何中文 i18n 包。本分支没有 `luci-theme-design` 源码、
中文翻译源或 `luci-i18n-*` 默认 token。
GRE、WireGuard、
IPsec/XFRM、IPIP、ip6tunnel、SIT、VXLAN、nf-nat6 及其 crypto 闭包不默认安装；
这些可选包/源码仍保留，官方 router 基线按自身依赖选择。

`package/kernel/linux/modules/zte.mk` 的 `KernelPackage/zte-fnoffload` 的
DEPENDS 仅为 `@TARGET_zte +kmod-zte-npu +kmod-nf-flow +kmod-nft-offload`。
`modinfo fnoffload.ko` 的硬依赖证据为 `depends: nf_flow_table,npu`；协议/隧道
模块不是它的硬依赖。构建后应核对 manifest 为 125 行。

## 3. 获取并复制固定提交的 feed 子集

feed 全量源码不入本分支。获取官方 Git 仓库及固定 fork 到独立目录，并切换到下面
的锁定提交（URL 也逐行列在 [FEEDS.lock.tsv](FEEDS.lock.tsv)）：

```sh
git clone --no-checkout https://git.openwrt.org/project/luci.git "$LUCI"
git -C "$LUCI" checkout --detach 28ad5ea43adf49915dfa33cd6c1722421c9addfc
git clone --no-checkout https://git.openwrt.org/feed/packages.git "$PACKAGES"
git -C "$PACKAGES" checkout --detach 45ede6c392b15b23ff98e8e9d256b6e9836084aa
git clone --no-checkout https://github.com/fxfall/luci.git "$FXFALL_LUCI"
git -C "$FXFALL_LUCI" checkout --detach f912581d5a20b29a852572510c97b9ea853e8d51
```

`$LUCI` 官方固定提交提供 332 个已用普通文件和 4 个相对链接；
`$PACKAGES` 官方固定提交覆盖表中的 22 行，候选已暂存 74 个普通文件；
`$FXFALL_LUCI` 固定 fork 提交只提供 `applications/luci-app-cpufreq` 的 6 个文件。
[FEEDS.lock.tsv](FEEDS.lock.tsv) 共 **43 行**（官方 `luci` 20 行、官方
`packages` 22 行、固定 `fxfall-luci` 1 行）。除原有 LuCI UI/协议包、`cgi-io`、
`luasrcdiet` 外，表中还登记官方 packages 的 `kernel/mdio-netlink`、
`utils/i2c-tools`、`net/mdio-tools`、`net/openssh`、`libs/libpam`、八个
`lang/python/` 包目录和七个 Python 共享 helper 文件；`lucihttp`、
`ucode-mod-html`、`rpcd-mod-luci` 已在官方 LuCI 列表中。带 `source` 和
`destination` 两列的完整表格就是复制清单；下列循环直接使用它：

```sh
while IFS=$'\t' read -r feed repo commit source destination; do
  [ "$feed" = feed ] && continue
  case "$feed" in
    luci) tree="$LUCI" ;;
    packages) tree="$PACKAGES" ;;
    fxfall-luci) tree="$FXFALL_LUCI" ;;
    *) echo "unknown feed: $feed" >&2; exit 2 ;;
  esac
  test "$(git -C "$tree" rev-parse HEAD)" = "$commit" || exit 2
  test ! -e "$OPENWRT/$destination" || exit 2
  mkdir -p "$(dirname "$OPENWRT/$destination")"
  cp -a "$tree/$source" "$OPENWRT/$destination"
done < "$SRC/d840n/FEEDS.lock.tsv"
```

这 43 行覆盖候选 `package/feeds` 中所有真正的源码文件和目录。唯一不在表内的
`package/feeds/packages/python` 是指向 `lang/python` 的构建树别名链接，不是
可复制源；`fxfall-luci` 也不是官方 OpenWrt main feed（官方 `luci` 的行和提交
未改）。新增官方项中，`i2c-tools`、`mdio-tools`、`openssh-sftp-server`、
`libpam`、`kmod-mdio-netlink` 及 Python host 闭包都未在最终 124 个可配置默认包
中选中，只作为此前候选/可选功能源保留；新增项中只有 fxfall 的
`luci-app-cpufreq` 在最终默认中。GRE/WireGuard/XFRM 等旧协议源同样仅是可选项。
没有把其它 feed 源码并入 overlay。实际构建中 OpenWrt 可能从官方来源下载包源码
归档，需正常网络或预先缓存；复制子集不等于这些下载已完成。

还要在干净官方构建树建立两个相对链接（它们不是上游源码，所以不放入五列复制
表）：`feeds/luci -> ../package/feeds/luci` 用于 ZWRT LuCI 配方的
`$(TOPDIR)/feeds/luci/luci.mk` include；`package/feeds/packages/python ->
lang/python` 是 Python 包的扫描别名：

```sh
mkdir -p "$OPENWRT/feeds"
ln -s ../package/feeds/luci "$OPENWRT/feeds/luci"
ln -s lang/python "$OPENWRT/package/feeds/packages/python"
```

## 4. 参考构建顺序

以下顺序是已经验证过的构建路径（Linux 主机，`$JOBS` 取可用并行度）。这些是
参考命令，不在 Mac 本机执行；也不要用此处的目录替代已有构建环境。先明确选择
target/profile，再运行 defconfig：

```sh
make -C "$OPENWRT" menuconfig   # 选 ZTE SoCs → ZX279133 → Skyworth SK-D840N
make -C "$OPENWRT" defconfig V=s
make -C "$OPENWRT" -j"$JOBS" target/linux/compile V=s
```

如果 Kbuild 因新可见符号停住配置提示，不手填一个不存在的选择；对已解包的
内核构建目录运行标准 Kbuild olddefconfig，然后重试目标编译。KDIR 位于
`build_dir/` 下，形如 `linux-zte_zx279133/linux-6.18.68`：

```sh
KDIR="$(find "$OPENWRT/build_dir" -type d -path '*/linux-zte_zx279133/linux-6.18.68' -print -quit)"
test -n "$KDIR"
# 使用已配置的 ARM64 OpenWrt 工具链；必要时先将其 staging_dir/toolchain-*/bin 加入 PATH。
make -C "$KDIR" ARCH=arm64 CROSS_COMPILE=aarch64-openwrt-linux-musl- olddefconfig
make -C "$OPENWRT" -j"$JOBS" target/linux/compile V=s
```

随后完成模块、安装和镜像。已验证的构建在 `package/install` 前已确保官方
`package/base-files/compile` 有安装元数据；若缺少
`staging_dir/.../base-files.version`，先构建该官方基础包再重试安装。

```sh
make -C "$OPENWRT" package/kernel/linux/clean V=s
make -C "$OPENWRT" -j"$JOBS" package/kernel/linux/compile V=s
make -C "$OPENWRT" -j"$JOBS" package/install V=s
make -C "$OPENWRT" -j"$JOBS" target/linux/install V=s
make -C "$OPENWRT" -j"$JOBS" world V=s
```

最终镜像由最后一步写回官方树的 `bin/targets/zte/zx279133/`。构建产物的留档
不在本分支、不提交二进制；完成后可用 `sha256sum -c sha256sums` 核对官方构建
目录自己的哈希记录，不要将旧候选的哈希套到新构建。最终 ImageBuilder 解包后，
`make info` 应列出 `skyworth_sk-d840n` 的 25 项默认包；直接
`make image PROFILE=skyworth_sk-d840n V=s`（无需任何 `PACKAGES` 参数）应退出 0，
并生成与上表 125 行 world manifest 相同的 manifest。第 78 轮在 `00b760` 基线的
`9b4dff06aa65e57c927ee705a6136a3dc5a1355e` 上已经实际完成
`target/linux/prepare`、`target/linux/compile`（新增 `REALTEK_PHY_HWMON` 配置
提示按标准 Kbuild olddefconfig 后）及 `make -j4 world V=s`；world 与 IB 验证结果
见 [README.md](README.md)。本轮只是真实构建/出图验证，没有刷入设备。细节见
[IMAGEBUILDER.md](IMAGEBUILDER.md)。

## 已知边界

- 本分支只包含 upstream OpenWrt 基线、本 BSP overlay 和 `d840n/` 文档；不包含
  修复前历史候选、构建工作目录、构建产物、镜像、feed 全量源码或私有微码。
- 最终默认 125 个包（124 个可配置包加 `kernel` 包）包含上述恢复的十个 ZTE
  硬件工具/UI 与基础 LuCI/uhttpd；不含 i18n。本分支没有 `luci-theme-design`
  源码、中文翻译源或主题默认脚本，也无 `luci-i18n-*` token；GRE/WireGuard/
  VXLAN/IPsec/XFRM/IPIP/ip6tunnel/SIT/nf-nat6/crypto 旧可选闭包不在默认中。
  `fnoffload` 的 `modinfo` 硬依赖为 `nf_flow_table,npu`，其 DEPENDS 只保留四个
  核心项；不得把可选协议模块误当成硬依赖。
- 此前的 ZTE 工具/UI 源码缺口已补齐：fork 包含全部四个 ZTE 工具/UI 源码目录
  以及完整 FEEDS 锁表。分支不包含 `luci-theme-design`、`zh_Hans` 翻译源或
  主题默认脚本；`image/routers.mk` 没有相应主题/`luci-i18n-*` token。可选 feed 源（`i2c-tools`、
  `mdio-tools`、`openssh`、`libpam`、`kmod-mdio-netlink`、Python host 闭包）
  未默认启用。
- 常规构建需要获取 OpenWrt/包的上游源码；最终验证以 Linux 6.18.68 和
  OpenWrt main `00b7606518cb73f4d8a68eec047efce71434f0d8` 为基线。不要把旧
  候选日志或哈希当作当前重建结果。
- 第 78 轮在 Linux 6.18.68 上完成真实构建（`target/linux/prepare`、compile、
  `make -j4 world V=s` 均成功），并做了 ImageBuilder 无参数出图验证；**未刷入
  设备**。此前轮 75 的 SSH `sysupgrade`/重启，以及当时的 LuCI、GPON、
  `fnoffload`/`zte-wan-ports` 服务和无光纤 carrier=0 记录保留为历史，不是本轮
  的设备复验。没有声称 PON 数据面或运营商互通验收通过。构建本 BSP 不授权
  刷写设备、读取真实备份或访问私有校准数据。

## 署名与来源

OpenWrt 6.18 port、适配、验证与文档：Qier LU <lvqier@gmail.com>（git author）
和 deepseek-flash（DeepSeek model，`Co-authored-by`）。
原始实现 / 上游源码：ZWRT Project，<https://github.com/fxfall/ZWRT>；
`Source-Commit: b3bbdd69ff3f9d1de95e8ab4d20d217a054fbe67`（评审版本／全量 BSP）、
`Source-Commit: d8a351989e376e74d902a79430b51c3d828ba9c9`（port/package 快照）、
`Source-Commit: 770b9f0ccf82e83901a3110f8c9611e4d631b44c`（ZWRT `next`，
2026-12-28，D840N-relevant rebase）。
ZWRT 未直接参与本分支的提交，也不是这些提交的 co-author。详见
[AUTHORS.md](AUTHORS.md) 和 [NOTICE](NOTICE)。
